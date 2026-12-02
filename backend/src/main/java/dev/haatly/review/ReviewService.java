package dev.haatly.review;

import dev.haatly.catalog.ProductRepository;
import dev.haatly.common.ApiException;
import dev.haatly.common.PageResponse;
import dev.haatly.order.OrderRepository;
import dev.haatly.order.OrderStatus;
import dev.haatly.review.dto.ReviewDtos.*;
import dev.haatly.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.EnumSet;
import java.util.LinkedHashMap;

@Service
@Transactional
public class ReviewService {
    private final ReviewRepository reviews;
    private final ProductRepository products;
    private final UserRepository users;
    private final OrderRepository orders;

    public ReviewService(ReviewRepository reviews, ProductRepository products, UserRepository users,
                         OrderRepository orders) {
        this.reviews = reviews;
        this.products = products;
        this.users = users;
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public PageResponse<ReviewDto> list(Long productId, int page, int size) {
        return PageResponse.of(reviews.findByProductIdOrderByCreatedAtDesc(productId, PageRequest.of(page, Math.min(size, 50))),
                this::toDto);
    }

    @Transactional(readOnly = true)
    public ReviewStats stats(Long productId) {
        var hist = new LinkedHashMap<Integer, Long>();
        for (int i = 5; i >= 1; i--) hist.put(i, 0L);
        reviews.histogram(productId).forEach(r -> hist.put(((Number) r[0]).intValue(), ((Number) r[1]).longValue()));
        var s = reviews.stats(productId).getFirst();
        return new ReviewStats(BigDecimal.valueOf(((Number) s[0]).doubleValue()).setScale(2, RoundingMode.HALF_UP),
                ((Number) s[1]).longValue(), hist);
    }

    public ReviewDto create(Long userId, Long productId, ReviewRequest req) {
        var product = products.findById(productId).orElseThrow(() -> ApiException.notFound("Product"));
        if (reviews.existsByProductIdAndUserId(productId, userId)) {
            throw ApiException.conflict("You have already reviewed this product");
        }
        var r = new Review();
        r.setProductId(productId);
        r.setUser(users.getReferenceById(userId));
        r.setRating(req.rating());
        r.setTitle(req.title());
        r.setBody(req.body());
        r.setVerified(orders.existsByUserIdAndItemsProductIdAndStatusIn(userId, productId,
                EnumSet.of(OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED)));
        reviews.saveAndFlush(r);
        refreshRating(product.getId());
        product.setReviewSummary(null);
        product.setReviewSummaryAt(null);
        return toDto(reviews.findById(r.getId()).orElseThrow());
    }

    public void refreshRating(Long productId) {
        var product = products.findById(productId).orElseThrow();
        var s = reviews.stats(productId).getFirst();
        product.setRatingAvg(BigDecimal.valueOf(((Number) s[0]).doubleValue()).setScale(2, RoundingMode.HALF_UP));
        product.setRatingCount(((Number) s[1]).intValue());
    }

    private ReviewDto toDto(Review r) {
        var name = r.getUser().getFullName();
        var parts = name.split(" ");
        var display = parts.length > 1 ? parts[0] + " " + parts[parts.length - 1].charAt(0) + "." : name;
        return new ReviewDto(r.getId(), r.getRating(), r.getTitle(), r.getBody(), display, r.isVerified(), r.getCreatedAt());
    }
}
