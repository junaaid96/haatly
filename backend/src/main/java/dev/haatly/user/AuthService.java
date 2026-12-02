package dev.haatly.user;

import dev.haatly.common.ApiException;
import dev.haatly.notification.NotificationService;
import dev.haatly.security.TokenService;
import dev.haatly.user.dto.AuthDtos.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@Transactional
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;
    private final UserMapper mapper;
    private final NotificationService notifications;
    private final ApplicationEventPublisher events;

    public AuthService(UserRepository users, PasswordEncoder encoder, TokenService tokens, UserMapper mapper,
                       NotificationService notifications, ApplicationEventPublisher events) {
        this.events = events;
        this.users = users;
        this.encoder = encoder;
        this.tokens = tokens;
        this.mapper = mapper;
        this.notifications = notifications;
    }

    public AuthResponse register(RegisterRequest req) {
        var email = req.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("An account with this email already exists");
        var user = new User();
        user.setEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPasswordHash(encoder.encode(req.password()));
        users.save(user);
        events.publishEvent(new UserRegisteredEvent(user.getId()));
        notifications.notify(user.getId(), "WELCOME", "Welcome to Haatly!",
                "Use code WELCOME10 for 10% off your first order. You earn 1 point for every $1 you spend.", "/products");
        return new AuthResponse(tokens.issue(user), mapper.user(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        var user = users.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new BadCredentialsException("bad credentials"));
        if (!user.isEnabled()) throw ApiException.forbidden("This account has been disabled");
        return new AuthResponse(tokens.issue(user), mapper.user(user));
    }

    @Transactional(readOnly = true)
    public UserDto me(Long userId) {
        return mapper.user(require(userId));
    }

    public UserDto updateProfile(Long userId, UpdateProfileRequest req) {
        var user = require(userId);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone());
        return mapper.user(user);
    }

    public void changePassword(Long userId, ChangePasswordRequest req) {
        var user = require(userId);
        if (!encoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        user.setPasswordHash(encoder.encode(req.newPassword()));
    }

    User require(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }
}
