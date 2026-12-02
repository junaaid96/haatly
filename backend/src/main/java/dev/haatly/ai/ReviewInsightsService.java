package dev.haatly.ai;

import dev.haatly.catalog.ProductRepository;
import dev.haatly.review.Review;
import dev.haatly.review.ReviewRepository;
import dev.haatly.review.dto.ReviewDtos.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/** AI review summary with pros/cons, cached on the product until a new review arrives. */
@Service
public class ReviewInsightsService {
    private static final Logger log = LoggerFactory.getLogger(ReviewInsightsService.class);

    public record AiInsights(String summary, List<String> pros, List<String> cons, String sentiment) {
    }

    private final AiGateway ai;
    private final ProductRepository products;
    private final ReviewRepository reviews;
    private final JsonMapper json;

    public ReviewInsightsService(AiGateway ai, ProductRepository products, ReviewRepository reviews, JsonMapper json) {
        this.ai = ai;
        this.products = products;
        this.reviews = reviews;
        this.json = json;
    }

    @Transactional
    public ReviewInsights insights(String slug) {
        var product = products.findBySlug(slug).orElseThrow(() -> dev.haatly.common.ApiException.notFound("Product"));
        if (product.getReviewSummary() != null) {
            try {
                return json.readValue(product.getReviewSummary(), ReviewInsights.class);
            } catch (Exception ignored) {
                // regenerate below
            }
        }
        var list = reviews.findTop40ByProductIdOrderByCreatedAtDesc(product.getId());
        if (list.isEmpty()) {
            return new ReviewInsights("No reviews yet — be the first to share your experience.", List.of(), List.of(),
                    "neutral", "stats", Instant.now());
        }
        var client = ai.chat();
        if (client.isPresent()) {
            try {
                var corpus = list.stream().map(r -> r.getRating() + "/5 " + (r.getTitle() == null ? "" : r.getTitle() + ": ") + r.getBody())
                        .collect(Collectors.joining("\n"));
                var out = client.get().prompt()
                        .system("""
                                Summarise customer reviews for shoppers. Return a 2-sentence neutral summary, 2-4 short pros,
                                0-3 short cons (each under 8 words) and overall sentiment: positive, mixed or negative.
                                Only use facts present in the reviews.
                                """)
                        .user("Product: " + product.getName() + "\nReviews:\n" + corpus)
                        .call()
                        .entity(AiInsights.class);
                if (out != null && out.summary() != null) {
                    var result = new ReviewInsights(out.summary(), nonNull(out.pros()), nonNull(out.cons()),
                            out.sentiment() == null ? "mixed" : out.sentiment().toLowerCase(), "ai", Instant.now());
                    product.setReviewSummary(json.writeValueAsString(result));
                    product.setReviewSummaryAt(Instant.now());
                    return result;
                }
            } catch (Exception e) {
                log.warn("AI review summary failed, using statistics: {}", e.getMessage());
            }
        }
        return statistical(list);
    }

    static ReviewInsights statistical(List<Review> list) {
        var avg = list.stream().mapToInt(Review::getRating).average().orElse(0);
        var pros = list.stream().filter(r -> r.getRating() >= 4 && r.getTitle() != null).map(Review::getTitle).distinct().limit(3).toList();
        var cons = list.stream().filter(r -> r.getRating() <= 3 && r.getTitle() != null).map(Review::getTitle).distinct().limit(2).toList();
        var sentiment = avg >= 4 ? "positive" : avg >= 3 ? "mixed" : "negative";
        var summary = "Rated %.1f/5 across %d recent reviews. %s".formatted(avg, list.size(),
                avg >= 4 ? "Most shoppers are happy with their purchase." : "Opinions are mixed, so check the details.");
        return new ReviewInsights(summary, pros, cons, sentiment, "stats", Instant.now());
    }

    private static List<String> nonNull(List<String> l) {
        if (l == null) return List.of();
        return l.stream().filter(x -> x != null && !x.isBlank()).map(String::strip).distinct().limit(4).toList();
    }
}
