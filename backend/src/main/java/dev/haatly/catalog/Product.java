package dev.haatly.catalog;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "products")
@Getter
@Setter
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String slug;
    private String shortDescription;
    private String description;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Category category;
    @ManyToOne(fetch = FetchType.LAZY)
    private Brand brand;
    private BigDecimal basePrice;
    private BigDecimal compareAtPrice;
    private boolean featured;
    private boolean active = true;
    private String tags;
    private String seoTitle;
    private String seoDescription;
    private BigDecimal ratingAvg = BigDecimal.ZERO;
    private int ratingCount;
    private int soldCount;
    private String reviewSummary;
    private Instant reviewSummaryAt;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("price ASC, id ASC")
    private List<ProductVariant> variants = new ArrayList<>();

    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public int totalStock() {
        return variants.stream().mapToInt(ProductVariant::getStock).sum();
    }

    public String primaryImage() {
        return images.isEmpty() ? null : images.getFirst().getUrl();
    }

    public void addImage(ProductImage image) {
        image.setProduct(this);
        images.add(image);
    }

    public void addVariant(ProductVariant variant) {
        variant.setProduct(this);
        variants.add(variant);
    }
}
