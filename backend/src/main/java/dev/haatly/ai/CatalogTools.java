package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import dev.haatly.catalog.CatalogService;
import dev.haatly.catalog.dto.CatalogDtos.*;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** Tools exposed to the LLM. One instance per chat turn so it can record which products were surfaced. */
class CatalogTools {
    record ToolProduct(String name, String slug, BigDecimal price, String category, String brand, BigDecimal rating,
                       boolean inStock, String summary) {
    }

    private final CatalogService catalog;
    private final SmartSearchService search;
    private final BundleService bundles;
    private final Set<Long> mentioned = new LinkedHashSet<>();
    private Bundle bundle;

    CatalogTools(CatalogService catalog, SmartSearchService search, BundleService bundles) {
        this.catalog = catalog;
        this.search = search;
        this.bundles = bundles;
    }

    @Tool(description = "Search the Haatly catalog by natural-language query. Returns up to 6 matching products with prices.")
    List<ToolProduct> searchProducts(@ToolParam(description = "What the shopper is looking for, e.g. 'wireless headphones for travel'") String query,
                                     @ToolParam(description = "Optional maximum price in USD", required = false) Double maxPrice) {
        var q = maxPrice == null ? query : query + " under $" + maxPrice.intValue();
        var results = search.search(q, 6).products();
        results.forEach(p -> mentioned.add(p.id()));
        return results.stream().map(CatalogTools::toTool).toList();
    }

    @Tool(description = "Get full details for one product by its slug, including options and stock.")
    String getProductDetails(@ToolParam(description = "Product slug from searchProducts") String slug) {
        var d = catalog.detail(slug);
        mentioned.add(d.id());
        var options = d.variants().stream().map(v -> v.name() + " ($" + v.price() + ", " + v.stock() + " in stock)").toList();
        return "%s by %s — $%s. %s Options: %s. Rating %s from %d reviews."
                .formatted(d.name(), d.brand() == null ? "Haatly" : d.brand().name(), d.price(), d.shortDescription(),
                        String.join("; ", options), d.ratingAvg(), d.ratingCount());
    }

    @Tool(description = "Build a complete product bundle that fits a budget. Use for setups/kits like 'home office under $500'.")
    String buildBundle(@ToolParam(description = "The shopper's need in their words") String need,
                       @ToolParam(description = "3-5 short product phrases that make up the bundle, e.g. ['standing desk','ergonomic chair']") List<String> items,
                       @ToolParam(description = "Total budget in USD") double budget) {
        bundle = bundles.build(need, BigDecimal.valueOf(budget), items);
        bundle.items().forEach(i -> mentioned.add(i.product().id()));
        if (bundle.items().isEmpty()) return "No bundle fits that budget.";
        var lines = bundle.items().stream().map(i -> "- " + i.product().name() + " ($" + i.product().price() + ") for " + i.forNeed()).toList();
        return "Bundle total $" + bundle.total() + " of $" + bundle.budget() + ":\n" + String.join("\n", lines)
                + (bundle.unmatched().isEmpty() ? "" : "\nNot found: " + String.join(", ", bundle.unmatched()));
    }

    Set<Long> mentionedProductIds() {
        return mentioned;
    }

    Bundle bundle() {
        return bundle;
    }

    private static ToolProduct toTool(ProductSummary p) {
        return new ToolProduct(p.name(), p.slug(), p.price(), p.categoryName(), p.brandName(), p.ratingAvg(), p.stock() > 0,
                p.shortDescription());
    }
}
