package dev.haatly.catalog;

import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.common.ApiException;
import dev.haatly.common.PageResponse;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CatalogService {

    public record SearchCriteria(String q, String category, List<String> brands, BigDecimal minPrice,
                                 BigDecimal maxPrice, Integer minRating, boolean inStock, boolean onSale,
                                 boolean featured, String sort) {
    }

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final BrandRepository brands;
    private final PriceHistoryRepository priceHistory;
    private final CatalogMapper mapper;

    public CatalogService(ProductRepository products, CategoryRepository categories, BrandRepository brands,
                          PriceHistoryRepository priceHistory, CatalogMapper mapper) {
        this.products = products;
        this.categories = categories;
        this.brands = brands;
        this.priceHistory = priceHistory;
        this.mapper = mapper;
    }

    public List<CategoryDto> categories() {
        var counts = products.findAll((root, q, cb) -> cb.isTrue(root.get("active"))).stream()
                .collect(Collectors.groupingBy(p -> p.getCategory().getId(), Collectors.counting()));
        return categories.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(c -> mapper.category(c, counts.getOrDefault(c.getId(), 0L))).toList();
    }

    public List<BrandDto> brands() {
        return brands.findAllByOrderByNameAsc().stream().map(mapper::brand).toList();
    }

    public Facets facets() {
        return new Facets(categories(), brands(), Optional.ofNullable(products.minPrice()).orElse(BigDecimal.ZERO),
                Optional.ofNullable(products.maxPrice()).orElse(BigDecimal.ZERO));
    }

    public PageResponse<ProductSummary> search(SearchCriteria c, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60), sort(c.sort()));
        return PageResponse.of(products.findAll(spec(c), pageable), mapper::summary);
    }

    public List<ProductSummary> searchList(SearchCriteria c, int limit) {
        return products.findAll(spec(c), PageRequest.of(0, limit, sort(c.sort()))).map(mapper::summary).getContent();
    }

    static Sort sort(String sort) {
        return switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by("basePrice").ascending();
            case "price_desc" -> Sort.by("basePrice").descending();
            case "newest" -> Sort.by("createdAt").descending();
            case "rating" -> Sort.by("ratingAvg").descending().and(Sort.by("ratingCount").descending());
            case "popular" -> Sort.by("soldCount").descending();
            default -> Sort.by("featured").descending().and(Sort.by("soldCount").descending()).and(Sort.by("id"));
        };
    }

    static Specification<Product> spec(SearchCriteria c) {
        return (root, query, cb) -> {
            var predicates = new ArrayList<jakarta.persistence.criteria.Predicate>();
            predicates.add(cb.isTrue(root.get("active")));
            if (c.q() != null && !c.q().isBlank()) {
                var brand = root.join("brand", JoinType.LEFT);
                var category = root.join("category", JoinType.LEFT);
                for (var term : c.q().toLowerCase(Locale.ROOT).trim().split("\\s+")) {
                    if (term.length() < 2) continue;
                    var like = "%" + term + "%";
                    predicates.add(cb.or(
                            cb.like(cb.lower(root.get("name")), like),
                            cb.like(cb.lower(cb.coalesce(root.get("shortDescription"), "")), like),
                            cb.like(cb.lower(cb.coalesce(root.get("tags"), "")), like),
                            cb.like(cb.lower(cb.coalesce(brand.get("name"), "")), like),
                            cb.like(cb.lower(category.get("name")), like)));
                }
            }
            if (c.category() != null && !c.category().isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), c.category()));
            }
            if (c.brands() != null && !c.brands().isEmpty()) {
                predicates.add(root.get("brand").get("slug").in(c.brands()));
            }
            if (c.minPrice() != null) predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), c.minPrice()));
            if (c.maxPrice() != null) predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), c.maxPrice()));
            if (c.minRating() != null) predicates.add(cb.greaterThanOrEqualTo(root.get("ratingAvg"), BigDecimal.valueOf(c.minRating())));
            if (c.onSale()) predicates.add(cb.isNotNull(root.get("compareAtPrice")));
            if (c.featured()) predicates.add(cb.isTrue(root.get("featured")));
            if (c.inStock()) {
                var sub = query.subquery(Long.class);
                var v = sub.from(ProductVariant.class);
                sub.select(v.get("id")).where(cb.equal(v.get("product"), root), cb.greaterThan(v.get("stock"), 0));
                predicates.add(cb.exists(sub));
            }
            return cb.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
    }

    public Product requireBySlug(String slug) {
        return products.findBySlug(slug).filter(Product::isActive).orElseThrow(() -> ApiException.notFound("Product"));
    }

    public ProductDetail detail(String slug) {
        return detail(requireBySlug(slug));
    }

    public ProductDetail detail(Product p) {
        var since = Instant.now().minus(90, ChronoUnit.DAYS);
        var history = priceHistory.findByProductIdOrderByRecordedAtAsc(p.getId()).stream()
                .filter(h -> h.getRecordedAt().isAfter(since))
                .map(h -> new PricePoint(h.getRecordedAt(), h.getPrice())).collect(Collectors.toCollection(ArrayList::new));
        if (history.isEmpty() || history.getLast().price().compareTo(p.getBasePrice()) != 0) {
            history.add(new PricePoint(Instant.now(), p.getBasePrice()));
        }
        var lowest = history.stream().map(PricePoint::price).min(BigDecimal::compareTo).orElse(p.getBasePrice());
        var highest = history.stream().map(PricePoint::price).max(BigDecimal::compareTo).orElse(p.getBasePrice());
        return new ProductDetail(p.getId(), p.getName(), p.getSlug(), p.getShortDescription(), p.getDescription(),
                mapper.category(p.getCategory(), 0), mapper.brand(p.getBrand()), p.getBasePrice(), p.getCompareAtPrice(),
                p.getRatingAvg(), p.getRatingCount(), p.getSoldCount(), CatalogMapper.tags(p.getTags()), p.getSeoTitle(),
                p.getSeoDescription(), p.isActive(), p.isFeatured(),
                p.getImages().stream().map(i -> new ImageDto(i.getId(), i.getUrl(), i.getAlt())).toList(),
                p.getVariants().stream().map(mapper::variant).toList(), history, lowest, highest, p.getCreatedAt());
    }

    /** "Frequently bought together": order co-occurrence first, then category best-sellers. */
    public List<ProductSummary> boughtTogether(String slug, int limit) {
        var p = requireBySlug(slug);
        var ids = new LinkedHashSet<>(products.frequentlyBoughtWith(p.getId(), limit));
        if (ids.size() < limit) {
            products.findTop8ByCategoryIdAndIdNotAndActiveTrueOrderBySoldCountDesc(p.getCategory().getId(), p.getId())
                    .forEach(o -> ids.add(o.getId()));
        }
        return byIdsOrdered(ids.stream().limit(limit).toList());
    }

    public List<ProductSummary> byIdsOrdered(List<Long> ids) {
        if (ids.isEmpty()) return List.of();
        var map = products.findByIdIn(ids).stream().filter(Product::isActive)
                .collect(Collectors.toMap(Product::getId, mapper::summary));
        return ids.stream().map(map::get).filter(Objects::nonNull).toList();
    }

    public Comparison compare(List<Long> ids) {
        if (ids.isEmpty() || ids.size() > 4) throw ApiException.badRequest("Compare between 1 and 4 products");
        var list = products.findByIdIn(ids);
        var ordered = ids.stream().flatMap(id -> list.stream().filter(p -> p.getId().equals(id))).toList();
        var rows = new ArrayList<CompareRow>();
        rows.add(row("Price", ordered, p -> "$" + p.getBasePrice().setScale(2, RoundingMode.HALF_UP)));
        rows.add(row("Brand", ordered, p -> p.getBrand() == null ? "—" : p.getBrand().getName()));
        rows.add(row("Category", ordered, p -> p.getCategory().getName()));
        rows.add(row("Rating", ordered, p -> p.getRatingCount() == 0 ? "No reviews" : p.getRatingAvg() + " ★ (" + p.getRatingCount() + ")"));
        rows.add(row("Options", ordered, p -> p.getVariants().stream().map(ProductVariant::getName).collect(Collectors.joining(", "))));
        rows.add(row("In stock", ordered, p -> p.totalStock() > 0 ? p.totalStock() + " units" : "Out of stock"));
        rows.add(row("Sold", ordered, p -> String.valueOf(p.getSoldCount())));
        rows.add(row("Highlights", ordered, p -> String.join(", ", CatalogMapper.tags(p.getTags()))));
        return new Comparison(ordered.stream().map(mapper::summary).toList(), rows);
    }

    private static CompareRow row(String label, List<Product> list, java.util.function.Function<Product, String> f) {
        return new CompareRow(label, list.stream().map(f).toList());
    }
}
