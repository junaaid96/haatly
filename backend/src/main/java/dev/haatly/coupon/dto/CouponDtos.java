package dev.haatly.coupon.dto;

import dev.haatly.coupon.CouponType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;

public final class CouponDtos {
    private CouponDtos() {
    }

    public record CouponRequest(@NotBlank @Size(max = 40) String code, @Size(max = 200) String description,
                                @NotNull CouponType type, @NotNull @Positive BigDecimal value,
                                @PositiveOrZero BigDecimal minOrder, @Positive Integer maxUses, Instant expiresAt,
                                boolean active) {
    }

    public record CouponDto(Long id, String code, String description, CouponType type, BigDecimal value,
                            BigDecimal minOrder, Integer maxUses, int usedCount, Instant expiresAt, boolean active) {
    }
}
