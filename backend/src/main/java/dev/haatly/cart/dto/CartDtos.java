package dev.haatly.cart.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public final class CartDtos {
    private CartDtos() {
    }

    public record AddItemRequest(@NotNull Long variantId, @Min(1) @Max(20) int quantity) {
    }

    public record UpdateItemRequest(@Min(1) @Max(20) int quantity) {
    }

    public record BulkAddRequest(@NotEmpty List<@Valid AddItemRequest> items) {
    }

    public record MergeRequest(@NotNull UUID guestCartId) {
    }

    public record CartItemDto(Long id, Long variantId, Long productId, String productName, String productSlug,
                              String variantName, String imageUrl, BigDecimal unitPrice, int quantity,
                              BigDecimal lineTotal, int stock) {
    }

    public record CartDto(UUID id, List<CartItemDto> items, int itemCount, BigDecimal subtotal) {
    }
}
