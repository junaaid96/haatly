package dev.haatly.review.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class ReviewDtos {
    private ReviewDtos() {
    }

    public record ReviewRequest(@Min(1) @Max(5) int rating, @Size(max = 120) String title,
                                @NotBlank @Size(min = 10, max = 2000) String body) {
    }

    public record ReviewDto(Long id, int rating, String title, String body, String author, boolean verified,
                            Instant createdAt) {
    }

    public record ReviewStats(BigDecimal average, long count, Map<Integer, Long> histogram) {
    }

    public record ReviewInsights(String summary, List<String> pros, List<String> cons, String sentiment,
                                 String source, Instant generatedAt) {
    }
}
