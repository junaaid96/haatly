package dev.haatly.user;

import dev.haatly.common.PageResponse;
import dev.haatly.security.CurrentUser;
import dev.haatly.user.dto.AdminUserDtos.*;
import dev.haatly.user.dto.AuthDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@Tag(name = "Admin · Users")
public class AdminUserController {
    private final AdminUserService users;

    public AdminUserController(AdminUserService users) {
        this.users = users;
    }

    @GetMapping
    PageResponse<UserDto> users(@RequestParam(required = false) String q, @RequestParam(defaultValue = "0") int page,
                                @RequestParam(defaultValue = "20") int size) {
        return users.list(q, page, size);
    }

    @PatchMapping("/{id}/role")
    UserDto role(Authentication a, @PathVariable Long id, @Valid @RequestBody RoleUpdate req) {
        return users.setRole(CurrentUser.require(a), id, req.role());
    }

    @PatchMapping("/{id}/enabled")
    UserDto enabled(Authentication a, @PathVariable Long id, @RequestBody EnabledUpdate req) {
        return users.setEnabled(CurrentUser.require(a), id, req.enabled());
    }
}
