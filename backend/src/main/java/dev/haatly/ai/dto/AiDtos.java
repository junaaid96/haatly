package dev.haatly.ai.dto;

import dev.haatly.catalog.dto.CatalogDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class AiDtos {
    private AiDtos() {
    }

    public record ChatRequest(@Size(max = 64) String conversationId, @NotBlank @Size(max = 1000) String message) {
    }

    public record BundleRequest(@NotBlank @Size(max = 300) String need, @Positive BigDecimal budget) {
    }

    public record BundleItem(CatalogDtos.ProductSummary product, String forNeed) {
    }

    public record Bundle(String need, BigDecimal budget, List<BundleItem> items, BigDecimal total,
                         BigDecimal remaining, List<String> unmatched) {
    }

    public record ChatReply(String conversationId, String reply, List<CatalogDtos.ProductSummary> products,
                            Bundle bundle, String mode) {
    }

    public record SearchResult(String mode, String interpretedQuery, BigDecimal maxPrice,
                               List<CatalogDtos.ProductSummary> products) {
    }

    public record AiStatus(String chatProvider, String chatModel, boolean chatAvailable, String embeddingProvider,
                           String embeddingModel, boolean embeddingAvailable, long indexedProducts) {
    }

    public record ProductCopyRequest(@NotBlank @Size(max = 160) String name, @Size(max = 80) String category,
                                     @Size(max = 80) String brand, @Size(max = 500) String keywords,
                                     @Size(max = 40) String tone) {
    }

    public record ProductCopy(String shortDescription, String description, String seoTitle, String seoDescription,
                              List<String> tags, String source) {
    }
}
