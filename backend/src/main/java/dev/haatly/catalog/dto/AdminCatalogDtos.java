package dev.haatly.catalog.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public final class AdminCatalogDtos {
    private AdminCatalogDtos() {
    }

    public record VariantUpsert(Long id, @NotBlank @Size(max = 64) String sku, @NotBlank @Size(max = 120) String name,
                                @Size(max = 40) String color, @Size(max = 40) String size,
                                @NotNull @Positive BigDecimal price, @PositiveOrZero int stock) {
    }

    public record ProductUpsert(@NotBlank @Size(max = 160) String name,
                                @Size(max = 180) String slug,
                                @Size(max = 300) String shortDescription,
                                String description,
                                @NotNull Long categoryId,
                                Long brandId,
                                @Positive BigDecimal compareAtPrice,
                                boolean featured,
                                boolean active,
                                List<String> tags,
                                @Size(max = 160) String seoTitle,
                                @Size(max = 320) String seoDescription,
                                List<String> images,
                                @NotEmpty List<@Valid VariantUpsert> variants) {
    }

    public record CategoryUpsert(@NotBlank @Size(max = 80) String name, @Size(max = 500) String description,
                                 @Size(max = 16) String icon, @Size(max = 16) String accent, int sortOrder) {
    }

    public record BrandUpsert(@NotBlank @Size(max = 80) String name, @Size(max = 500) String description) {
    }

    public record InventoryRow(Long variantId, Long productId, String productName, String productSlug, String imageUrl,
                               String sku, String variantName, BigDecimal price, int stock) {
    }

    public record StockUpdate(@PositiveOrZero @Max(100_000) int stock) {
    }
}
