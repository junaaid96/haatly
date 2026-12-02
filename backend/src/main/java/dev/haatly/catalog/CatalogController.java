package dev.haatly.catalog;

import dev.haatly.catalog.CatalogService.*;
import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.common.PageResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/catalog")
@Tag(name = "Catalog")
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/categories")
    List<CategoryDto> categories() {
        return catalog.categories();
    }

    @GetMapping("/brands")
    List<BrandDto> brands() {
        return catalog.brands();
    }

    @GetMapping("/facets")
    Facets facets() {
        return catalog.facets();
    }

    @GetMapping("/products")
    PageResponse<ProductSummary> products(@RequestParam(required = false) String q,
                                          @RequestParam(required = false) String category,
                                          @RequestParam(required = false) List<String> brand,
                                          @RequestParam(required = false) BigDecimal minPrice,
                                          @RequestParam(required = false) BigDecimal maxPrice,
                                          @RequestParam(required = false) Integer minRating,
                                          @RequestParam(defaultValue = "false") boolean inStock,
                                          @RequestParam(defaultValue = "false") boolean onSale,
                                          @RequestParam(defaultValue = "false") boolean featured,
                                          @RequestParam(required = false) String sort,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "12") int size) {
        return catalog.search(new SearchCriteria(q, category, brand, minPrice, maxPrice, minRating, inStock, onSale, featured, sort), page, size);
    }

    @GetMapping("/products/{slug}")
    ProductDetail product(@PathVariable String slug) {
        return catalog.detail(slug);
    }

    @GetMapping("/products/{slug}/bought-together")
    List<ProductSummary> boughtTogether(@PathVariable String slug) {
        return catalog.boughtTogether(slug, 4);
    }

    @GetMapping("/products/by-ids")
    List<ProductSummary> byIds(@RequestParam List<Long> ids) {
        return catalog.byIdsOrdered(ids.stream().limit(24).toList());
    }

    @GetMapping("/compare")
    Comparison compare(@RequestParam List<Long> ids) {
        return catalog.compare(ids);
    }
}
