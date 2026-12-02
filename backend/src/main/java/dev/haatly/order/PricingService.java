package dev.haatly.order;

import dev.haatly.coupon.Coupon;
import dev.haatly.coupon.CouponRepository;
import dev.haatly.coupon.CouponType;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Optional;

/** Central pricing rules: coupons, shipping, tax and loyalty points. */
@Service
public class PricingService {
    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("75.00");
    public static final BigDecimal TAX_RATE = new BigDecimal("0.08");
    public static final int POINTS_PER_DOLLAR_VALUE = 100;

    public record CouponResult(Coupon coupon, BigDecimal discount, String message) {
    }

    public record Totals(BigDecimal subtotal, BigDecimal discount, Coupon coupon, String couponMessage,
                         BigDecimal shipping, BigDecimal tax, int pointsRedeemed, BigDecimal pointsDiscount,
                         BigDecimal total, int pointsToEarn) {
    }

    private final CouponRepository coupons;

    public PricingService(CouponRepository coupons) {
        this.coupons = coupons;
    }

    public CouponResult applyCoupon(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) return new CouponResult(null, BigDecimal.ZERO, null);
        Optional<Coupon> found = coupons.findByCodeIgnoreCase(code.trim());
        if (found.isEmpty() || !found.get().isActive()) return new CouponResult(null, BigDecimal.ZERO, "Coupon not found");
        var c = found.get();
        if (c.getExpiresAt() != null && c.getExpiresAt().isBefore(Instant.now()))
            return new CouponResult(null, BigDecimal.ZERO, "This coupon has expired");
        if (c.getMaxUses() != null && c.getUsedCount() >= c.getMaxUses())
            return new CouponResult(null, BigDecimal.ZERO, "This coupon has reached its usage limit");
        if (subtotal.compareTo(c.getMinOrder()) < 0)
            return new CouponResult(null, BigDecimal.ZERO, "Spend $" + c.getMinOrder() + " or more to use " + c.getCode());
        var discount = c.getType() == CouponType.PERCENT
                ? subtotal.multiply(c.getValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                : c.getValue().min(subtotal);
        return new CouponResult(c, discount, c.getCode() + " applied");
    }

    public BigDecimal shipping(ShippingMethod method, BigDecimal discountedSubtotal) {
        return switch (method == null ? ShippingMethod.STANDARD : method) {
            case STANDARD -> discountedSubtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : new BigDecimal("5.99");
            case EXPRESS -> new BigDecimal("14.99");
            case PICKUP -> BigDecimal.ZERO;
        };
    }

    public Totals totals(BigDecimal subtotal, String couponCode, ShippingMethod method, int pointsRequested, int pointsAvailable) {
        var coupon = applyCoupon(couponCode, subtotal);
        var afterDiscount = subtotal.subtract(coupon.discount());
        var shipping = shipping(method, afterDiscount);
        var tax = afterDiscount.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        var preTotal = afterDiscount.add(shipping).add(tax);
        // Points can cover up to 50% of the order; 100 points = $1.
        var maxPointsByValue = preTotal.multiply(BigDecimal.valueOf(POINTS_PER_DOLLAR_VALUE / 2)).intValue();
        var points = Math.max(0, Math.min(pointsRequested, Math.min(pointsAvailable, maxPointsByValue)));
        var pointsDiscount = BigDecimal.valueOf(points).divide(BigDecimal.valueOf(POINTS_PER_DOLLAR_VALUE), 2, RoundingMode.DOWN);
        var total = preTotal.subtract(pointsDiscount).setScale(2, RoundingMode.HALF_UP);
        var earn = afterDiscount.subtract(pointsDiscount).max(BigDecimal.ZERO).intValue();
        return new Totals(subtotal.setScale(2, RoundingMode.HALF_UP), coupon.discount(), coupon.coupon(), coupon.message(),
                shipping, tax, points, pointsDiscount, total, earn);
    }
}
