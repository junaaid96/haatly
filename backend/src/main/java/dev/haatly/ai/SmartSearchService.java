package dev.haatly.ai;

import dev.haatly.ai.dto.AiDtos.*;
import dev.haatly.catalog.CatalogService;
import dev.haatly.catalog.CatalogService.*;
import dev.haatly.catalog.dto.CatalogDtos.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;

/** Hybrid search: semantic (pgvector) results first, keyword results to fill, with parsed price limits. */
@Service
public class SmartSearchService {
    private final ProductIndexService index;
    private final CatalogService catalog;

    public SmartSearchService(ProductIndexService index, CatalogService catalog) {
        this.index = index;
        this.catalog = catalog;
    }

    public SearchResult search(String query, int limit) {
        var parsed = QueryParser.parse(query);
        var q = parsed.query().isBlank() ? query : parsed.query();
        var semanticIds = index.search(query, limit * 2);
        var merged = new LinkedHashMap<Long, ProductSummary>();
        catalog.byIdsOrdered(semanticIds).stream().filter(p -> fits(p, parsed.maxPrice()))
                .forEach(p -> merged.putIfAbsent(p.id(), p));
        keyword(q, parsed.maxPrice(), limit).forEach(p -> merged.putIfAbsent(p.id(), p));
        var mode = semanticIds.isEmpty() ? "keyword" : "semantic";
        return new SearchResult(mode, q, parsed.maxPrice(), merged.values().stream().limit(limit).toList());
    }

    /** Candidate products for one need, most relevant first. */
    public List<ProductSummary> candidates(String need, BigDecimal maxPrice, int limit) {
        var merged = new LinkedHashMap<Long, ProductSummary>();
        catalog.byIdsOrdered(index.search(need, limit)).stream()
                .filter(p -> p.stock() > 0 && fits(p, maxPrice)).forEach(p -> merged.putIfAbsent(p.id(), p));
        keyword(need, maxPrice, limit).stream().filter(p -> p.stock() > 0).forEach(p -> merged.putIfAbsent(p.id(), p));
        return merged.values().stream().limit(limit).toList();
    }

    private List<ProductSummary> keyword(String q, BigDecimal maxPrice, int limit) {
        var results = catalog.searchList(new SearchCriteria(q, null, null, null, maxPrice, null, false, false, false, null), limit);
        if (!results.isEmpty() || !q.contains(" ")) return results;
        // Relax multi-word queries: any single term may match.
        var merged = new LinkedHashMap<Long, ProductSummary>();
        for (var term : q.split("\\s+")) {
            if (term.length() < 3) continue;
            catalog.searchList(new SearchCriteria(term, null, null, null, maxPrice, null, false, false, false, null), limit)
                    .forEach(p -> merged.putIfAbsent(p.id(), p));
        }
        return merged.values().stream().limit(limit).toList();
    }

    private static boolean fits(ProductSummary p, BigDecimal max) {
        return max == null || p.price().compareTo(max) <= 0;
    }
}
