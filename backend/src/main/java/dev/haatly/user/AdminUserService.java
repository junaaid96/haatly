package dev.haatly.user;

import dev.haatly.common.ApiException;
import dev.haatly.common.PageResponse;
import dev.haatly.user.dto.AuthDtos.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@Transactional
public class AdminUserService {
    private final UserRepository users;
    private final UserMapper mapper;

    public AdminUserService(UserRepository users, UserMapper mapper) {
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDto> list(String q, int page, int size) {
        return PageResponse.of(users.search(q == null || q.isBlank() ? null : q.trim(),
                PageRequest.of(page, Math.min(size, 100), Sort.by("createdAt").descending())), mapper::user);
    }

    public UserDto setRole(Long actorId, Long id, String role) {
        if (actorId.equals(id)) throw ApiException.badRequest("You cannot change your own role");
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        try {
            u.setRole(Role.valueOf(role.toUpperCase(Locale.ROOT)));
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Unknown role " + role);
        }
        return mapper.user(u);
    }

    public UserDto setEnabled(Long actorId, Long id, boolean enabled) {
        if (actorId.equals(id)) throw ApiException.badRequest("You cannot disable your own account");
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setEnabled(enabled);
        return mapper.user(u);
    }
}
