package dev.haatly.review;

import dev.haatly.ai.ReviewInsightsService;
import dev.haatly.common.PageResponse;
import dev.haatly.review.dto.ReviewDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Reviews")
public class ReviewController {
    private final ReviewService reviews;
    private final ReviewInsightsService insights;

    public ReviewController(ReviewService reviews, ReviewInsightsService insights) {
        this.reviews = reviews;
        this.insights = insights;
    }

    @PostMapping("/products/{id}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    ReviewDto review(Authentication a, @PathVariable Long id, @Valid @RequestBody ReviewRequest req) {
        return reviews.create(CurrentUser.require(a), id, req);
    }

    @GetMapping("/catalog/products/{id}/reviews")
    PageResponse<ReviewDto> reviews(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "5") int size) {
        return reviews.list(id, page, size);
    }

    @GetMapping("/catalog/products/{id}/review-stats")
    ReviewStats reviewStats(@PathVariable Long id) {
        return reviews.stats(id);
    }

    @GetMapping("/catalog/products/{slug}/review-insights")
    ReviewInsights reviewInsights(@PathVariable String slug) {
        return insights.insights(slug);
    }
}
