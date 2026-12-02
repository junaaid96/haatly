package dev.haatly.alert;

import dev.haatly.alert.dto.AlertDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@Tag(name = "Alerts")
public class AlertController {
    private final AlertService alerts;

    public AlertController(AlertService alerts) {
        this.alerts = alerts;
    }

    @GetMapping
    List<AlertDto> alerts(Authentication a) {
        return alerts.list(CurrentUser.require(a));
    }

    @PostMapping
    AlertDto createAlert(Authentication a, @Valid @RequestBody AlertRequest req) {
        return alerts.upsert(CurrentUser.require(a), req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteAlert(Authentication a, @PathVariable Long id) {
        alerts.delete(CurrentUser.require(a), id);
    }
}
