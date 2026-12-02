package dev.haatly.alert.dto;

import dev.haatly.alert.AlertType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;

public final class AlertDtos {
    private AlertDtos() {
    }

    public record AlertRequest(@NotNull Long productId, @NotNull AlertType type, @PositiveOrZero BigDecimal targetPrice) {
    }

    public record AlertDto(Long id, AlertType type, BigDecimal targetPrice, boolean active, Instant createdAt,
                           Instant triggeredAt, dev.haatly.catalog.dto.CatalogDtos.ProductSummary product) {
    }
}
