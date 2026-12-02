package dev.haatly.admin;

import dev.haatly.admin.dto.DashboardDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin")
public class AdminDashboardController {
    private final DashboardService dashboard;

    public AdminDashboardController(DashboardService dashboard) {
        this.dashboard = dashboard;
    }

    @GetMapping("/dashboard")
    Dashboard dashboard() {
        return dashboard.dashboard();
    }
}
