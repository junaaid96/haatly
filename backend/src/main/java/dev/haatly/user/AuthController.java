package dev.haatly.user;

import dev.haatly.security.CurrentUser;
import dev.haatly.user.dto.AuthDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req);
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    @GetMapping("/me")
    UserDto me(Authentication authentication) {
        return auth.me(CurrentUser.require(authentication));
    }

    @PatchMapping("/me")
    UserDto update(Authentication authentication, @Valid @RequestBody UpdateProfileRequest req) {
        return auth.updateProfile(CurrentUser.require(authentication), req);
    }

    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changePassword(Authentication authentication, @Valid @RequestBody ChangePasswordRequest req) {
        auth.changePassword(CurrentUser.require(authentication), req);
    }
}
