package dev.haatly.catalog.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class CatalogDtos {
    private CatalogDtos() {
    }

    public record CategoryDto(Long id, String name, String slug, String description, String icon, String accent,
                              long productCount) {
    }

    public record BrandDto(Long id, String name, String slug, String description) {
    }

    public record ImageDto(Long id, String url, String alt) {
    }

    public record VariantDto(Long id, String sku, String name, String color, String size, BigDecimal price, int stock) {
    }

    public record PricePoint(Instant at, BigDecimal price) {
    }

    public record ProductSummary(Long id, String name, String slug, String shortDescription, String categoryName,
                                 String categorySlug, String brandName, BigDecimal price, BigDecimal compareAtPrice,
                                 String imageUrl, BigDecimal ratingAvg, int ratingCount, int soldCount, int stock,
                                 boolean featured, Long defaultVariantId, List<String> tags) {
    }

    public record ProductDetail(Long id, String name, String slug, String shortDescription, String description,
                                CategoryDto category, BrandDto brand, BigDecimal price, BigDecimal compareAtPrice,
                                BigDecimal ratingAvg, int ratingCount, int soldCount, List<String> tags,
                                String seoTitle, String seoDescription, boolean active, boolean featured,
                                List<ImageDto> images, List<VariantDto> variants, List<PricePoint> priceHistory,
                                BigDecimal lowest90d, BigDecimal highest90d, Instant createdAt) {
    }

    public record Facets(List<CategoryDto> categories, List<BrandDto> brands, BigDecimal minPrice, BigDecimal maxPrice) {
    }

    public record CompareRow(String label, List<String> values) {
    }

    public record Comparison(List<ProductSummary> products, List<CompareRow> rows) {
    }
}
