package dev.haatly.user.dto;

import jakarta.validation.constraints.*;

public final class AdminUserDtos {
    private AdminUserDtos() {
    }

    public record RoleUpdate(@NotBlank String role) {
    }

    public record EnabledUpdate(boolean enabled) {
    }
}
