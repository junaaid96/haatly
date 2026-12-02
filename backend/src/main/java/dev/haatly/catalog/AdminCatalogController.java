package dev.haatly.catalog;

import dev.haatly.catalog.dto.AdminCatalogDtos.*;
import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.common.PageResponse;
import dev.haatly.media.MediaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin · Catalog")
public class AdminCatalogController {
    private final AdminCatalogService catalog;
    private final MediaService media;

    public AdminCatalogController(AdminCatalogService catalog, MediaService media) {
        this.catalog = catalog;
        this.media = media;
    }

    @GetMapping("/products")
    PageResponse<ProductSummary> products(@RequestParam(required = false) String q, @RequestParam(required = false) String category,
                                          @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return catalog.list(q, category, page, size);
    }

    @GetMapping("/products/{id}")
    ProductDetail product(@PathVariable Long id) {
        return catalog.get(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    ProductDetail create(@Valid @RequestBody ProductUpsert req) {
        return catalog.create(req);
    }

    @PutMapping("/products/{id}")
    ProductDetail update(@PathVariable Long id, @Valid @RequestBody ProductUpsert req) {
        return catalog.update(id, req);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void archive(@PathVariable Long id) {
        catalog.archive(id);
    }

    @GetMapping("/inventory")
    PageResponse<InventoryRow> inventory(@RequestParam(defaultValue = "") String q,
                                         @RequestParam(defaultValue = "false") boolean lowOnly,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "20") int size) {
        return catalog.inventory(q, lowOnly, page, size);
    }

    @PatchMapping("/inventory/{variantId}")
    InventoryRow setStock(@PathVariable Long variantId, @Valid @RequestBody StockUpdate req) {
        return catalog.setStock(variantId, req.stock());
    }

    @PostMapping(value = "/uploads", consumes = "multipart/form-data")
    Map<String, String> upload(@RequestParam("file") MultipartFile file) {
        return Map.of("url", media.store(file));
    }

    @PostMapping("/categories")
    CategoryDto createCategory(@Valid @RequestBody CategoryUpsert req) {
        return catalog.createCategory(req);
    }

    @PutMapping("/categories/{id}")
    CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryUpsert req) {
        return catalog.updateCategory(id, req);
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteCategory(@PathVariable Long id) {
        catalog.deleteCategory(id);
    }

    @PostMapping("/brands")
    BrandDto createBrand(@Valid @RequestBody BrandUpsert req) {
        return catalog.createBrand(req);
    }

    @PutMapping("/brands/{id}")
    BrandDto updateBrand(@PathVariable Long id, @Valid @RequestBody BrandUpsert req) {
        return catalog.updateBrand(id, req);
    }

    @DeleteMapping("/brands/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteBrand(@PathVariable Long id) {
        catalog.deleteBrand(id);
    }
}
