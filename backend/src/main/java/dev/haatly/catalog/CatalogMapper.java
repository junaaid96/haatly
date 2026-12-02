package dev.haatly.catalog;

import dev.haatly.catalog.dto.CatalogDtos.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/** Maps catalog entities to API records. */
@Component
public class CatalogMapper {

    public static List<String> tags(String tags) {
        if (tags == null || tags.isBlank()) return List.of();
        return Arrays.stream(tags.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    public CategoryDto category(Category c, long count) {
        return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getIcon(), c.getAccent(), count);
    }

    public BrandDto brand(Brand b) {
        return b == null ? null : new BrandDto(b.getId(), b.getName(), b.getSlug(), b.getDescription());
    }

    public ProductSummary summary(Product p) {
        var defaultVariant = p.getVariants().stream()
                .filter(v -> v.getStock() > 0)
                .min(Comparator.comparing(ProductVariant::getPrice))
                .or(() -> p.getVariants().stream().findFirst());
        return new ProductSummary(p.getId(), p.getName(), p.getSlug(), p.getShortDescription(),
                p.getCategory().getName(), p.getCategory().getSlug(),
                p.getBrand() == null ? null : p.getBrand().getName(),
                p.getBasePrice(), p.getCompareAtPrice(), p.primaryImage(), p.getRatingAvg(), p.getRatingCount(),
                p.getSoldCount(), p.totalStock(), p.isFeatured(), defaultVariant.map(ProductVariant::getId).orElse(null),
                tags(p.getTags()));
    }

    public VariantDto variant(ProductVariant v) {
        return new VariantDto(v.getId(), v.getSku(), v.getName(), v.getColor(), v.getSize(), v.getPrice(), v.getStock());
    }
}
