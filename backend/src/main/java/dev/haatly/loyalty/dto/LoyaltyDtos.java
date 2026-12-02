package dev.haatly.loyalty.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class LoyaltyDtos {
    private LoyaltyDtos() {
    }

    public record LoyaltyTxDto(int points, String reason, Instant at) {
    }

    public record LoyaltyDto(int balance, String tier, int lifetimeEarned, int nextTierAt, BigDecimal balanceValue,
                             List<LoyaltyTxDto> history) {
    }
}
