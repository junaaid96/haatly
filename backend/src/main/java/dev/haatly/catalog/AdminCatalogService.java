package dev.haatly.catalog;

import dev.haatly.alert.AlertService;
import dev.haatly.catalog.dto.AdminCatalogDtos.*;
import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.common.ApiException;
import dev.haatly.common.PageResponse;
import dev.haatly.common.Slugs;
import dev.haatly.media.MediaService;
import dev.haatly.media.ProductArt;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminCatalogService {
    public static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final BrandRepository brands;
    private final ProductVariantRepository variants;
    private final PriceHistoryRepository priceHistory;
    private final AlertService alerts;
    private final CatalogService catalog;
    private final CatalogMapper mapper;
    private final ApplicationEventPublisher events;
    private final MediaService media;

    public AdminCatalogService(ProductRepository products, CategoryRepository categories, BrandRepository brands,
                               ProductVariantRepository variants, PriceHistoryRepository priceHistory, AlertService alerts,
                               CatalogService catalog, CatalogMapper mapper, ApplicationEventPublisher events,
                               MediaService media) {
        this.media = media;
        this.products = products;
        this.categories = categories;
        this.brands = brands;
        this.variants = variants;
        this.priceHistory = priceHistory;
        this.alerts = alerts;
        this.catalog = catalog;
        this.mapper = mapper;
        this.events = events;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductSummary> list(String q, String category, int page, int size) {
        var page0 = products.findAll((root, query, cb) -> {
            var preds = new ArrayList<jakarta.persistence.criteria.Predicate>();
            if (q != null && !q.isBlank()) {
                preds.add(cb.like(cb.lower(root.get("name")), "%" + q.toLowerCase(Locale.ROOT) + "%"));
            }
            if (category != null && !category.isBlank()) preds.add(cb.equal(root.get("category").get("slug"), category));
            return cb.and(preds.toArray(jakarta.persistence.criteria.Predicate[]::new));
        }, PageRequest.of(page, Math.min(size, 100), Sort.by("updatedAt").descending()));
        return PageResponse.of(page0, mapper::summary);
    }

    @Transactional(readOnly = true)
    public ProductDetail get(Long id) {
        return catalog.detail(require(id));
    }

    public ProductDetail create(ProductUpsert req) {
        var p = new Product();
        apply(p, req, true);
        if (p.getImages().isEmpty()) addGeneratedImage(p);
        products.save(p);
        priceHistory.save(PriceHistory.of(p.getId(), p.getBasePrice(), p.getCreatedAt()));
        events.publishEvent(new ProductChangedEvent(p.getId()));
        return catalog.detail(p);
    }

    public ProductDetail update(Long id, ProductUpsert req) {
        var p = require(id);
        var oldPrice = p.getBasePrice();
        var wasOutOfStock = p.totalStock() == 0;
        apply(p, req, false);
        products.saveAndFlush(p);
        if (oldPrice.compareTo(p.getBasePrice()) != 0) {
            priceHistory.save(PriceHistory.of(p.getId(), p.getBasePrice(), java.time.Instant.now()));
            alerts.onPriceChanged(p, oldPrice, p.getBasePrice());
        }
        if (wasOutOfStock && p.totalStock() > 0) alerts.onRestocked(p);
        events.publishEvent(new ProductChangedEvent(p.getId()));
        return catalog.detail(p);
    }

    @Transactional(readOnly = true)
    public PageResponse<InventoryRow> inventory(String q, boolean lowOnly, int page, int size) {
        var term = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        var pageable = PageRequest.of(page, Math.min(size, 100), Sort.by("stock").ascending().and(Sort.by("id")));
        return PageResponse.of(variants.inventory(term, lowOnly, LOW_STOCK_THRESHOLD, pageable), this::inventoryRow);
    }

    /** Sets a variant's stock; going from sold-out to available notifies back-in-stock subscribers. */
    public InventoryRow setStock(Long variantId, int stock) {
        var v = variants.findById(variantId).orElseThrow(() -> ApiException.notFound("Variant"));
        var p = v.getProduct();
        var wasOutOfStock = p.totalStock() == 0;
        v.setStock(stock);
        if (wasOutOfStock && p.totalStock() > 0) alerts.onRestocked(p);
        events.publishEvent(new ProductChangedEvent(p.getId()));
        return inventoryRow(v);
    }

    private InventoryRow inventoryRow(ProductVariant v) {
        var p = v.getProduct();
        var image = p.getImages().isEmpty() ? null : p.getImages().getFirst().getUrl();
        return new InventoryRow(v.getId(), p.getId(), p.getName(), p.getSlug(), image, v.getSku(), v.getName(),
                v.getPrice(), v.getStock());
    }

    public void archive(Long id) {
        require(id).setActive(false);
        events.publishEvent(new ProductChangedEvent(id));
    }

    private void addGeneratedImage(Product p) {
        var c = p.getCategory();
        var svg = ProductArt.svg(c.getIcon() == null ? "🛍️" : c.getIcon(), c.getAccent() == null ? "#ea580c" : c.getAccent(), "#fed7aa", 0);
        var img = new ProductImage();
        img.setUrl(media.writeText("products/" + p.getSlug() + "-1.svg", svg));
        img.setAlt(p.getName());
        p.addImage(img);
    }

    private void apply(Product p, ProductUpsert req, boolean creating) {
        p.setName(req.name().trim());
        var slug = req.slug() == null || req.slug().isBlank() ? Slugs.slugify(req.name()) : Slugs.slugify(req.slug());
        if (!slug.equals(p.getSlug())) {
            var candidate = slug;
            int n = 2;
            while (products.existsBySlug(candidate)) candidate = slug + "-" + n++;
            p.setSlug(candidate);
        }
        p.setShortDescription(req.shortDescription());
        p.setDescription(req.description());
        p.setCategory(categories.findById(req.categoryId()).orElseThrow(() -> ApiException.badRequest("Unknown category")));
        p.setBrand(req.brandId() == null ? null : brands.findById(req.brandId()).orElseThrow(() -> ApiException.badRequest("Unknown brand")));
        p.setCompareAtPrice(req.compareAtPrice());
        p.setFeatured(req.featured());
        p.setActive(creating || req.active());
        p.setTags(req.tags() == null ? null : String.join(", ", req.tags()));
        p.setSeoTitle(req.seoTitle());
        p.setSeoDescription(req.seoDescription());

        if (req.images() != null) {
            p.getImages().clear();
            int i = 0;
            for (var url : req.images()) {
                if (url == null || url.isBlank()) continue;
                var img = new ProductImage();
                img.setUrl(url);
                img.setAlt(p.getName());
                img.setSortOrder(i++);
                p.addImage(img);
            }
        }

        var existing = p.getVariants().stream().filter(v -> v.getId() != null)
                .collect(Collectors.toMap(ProductVariant::getId, Function.identity()));
        var keep = new HashSet<Long>();
        for (var vu : req.variants()) {
            ProductVariant v;
            if (vu.id() != null && existing.containsKey(vu.id())) {
                v = existing.get(vu.id());
                keep.add(v.getId());
            } else {
                if (variants.existsBySku(vu.sku())) throw ApiException.conflict("SKU " + vu.sku() + " already exists");
                v = new ProductVariant();
                p.addVariant(v);
            }
            v.setSku(vu.sku().trim());
            v.setName(vu.name().trim());
            v.setColor(vu.color());
            v.setSize(vu.size());
            v.setPrice(vu.price());
            v.setStock(vu.stock());
        }
        p.getVariants().removeIf(v -> v.getId() != null && !keep.contains(v.getId()));
        p.setBasePrice(p.getVariants().stream().map(ProductVariant::getPrice).min(BigDecimal::compareTo).orElseThrow());
    }

    private Product require(Long id) {
        return products.findById(id).orElseThrow(() -> ApiException.notFound("Product"));
    }

    // Categories & brands
    public CategoryDto createCategory(CategoryUpsert req) {
        var c = new Category();
        applyCategory(c, req);
        return mapper.category(categories.save(c), 0);
    }

    public CategoryDto updateCategory(Long id, CategoryUpsert req) {
        var c = categories.findById(id).orElseThrow(() -> ApiException.notFound("Category"));
        applyCategory(c, req);
        return mapper.category(c, 0);
    }

    public void deleteCategory(Long id) {
        categories.deleteById(id);
    }

    private void applyCategory(Category c, CategoryUpsert req) {
        c.setName(req.name());
        c.setSlug(Slugs.slugify(req.name()));
        c.setDescription(req.description());
        c.setIcon(req.icon());
        c.setAccent(req.accent());
        c.setSortOrder(req.sortOrder());
    }

    public BrandDto createBrand(BrandUpsert req) {
        var b = new Brand();
        b.setName(req.name());
        b.setSlug(Slugs.slugify(req.name()));
        b.setDescription(req.description());
        return mapper.brand(brands.save(b));
    }

    public BrandDto updateBrand(Long id, BrandUpsert req) {
        var b = brands.findById(id).orElseThrow(() -> ApiException.notFound("Brand"));
        b.setName(req.name());
        b.setSlug(Slugs.slugify(req.name()));
        b.setDescription(req.description());
        return mapper.brand(b);
    }

    public void deleteBrand(Long id) {
        brands.deleteById(id);
    }
}
