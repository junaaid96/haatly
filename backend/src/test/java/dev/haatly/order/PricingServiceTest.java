package dev.haatly.order;

import dev.haatly.coupon.Coupon;
import dev.haatly.coupon.CouponRepository;
import dev.haatly.coupon.CouponType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PricingServiceTest {
    private final CouponRepository coupons = mock(CouponRepository.class);
    private final PricingService pricing = new PricingService(coupons);

    @BeforeEach
    void noCouponsByDefault() {
        when(coupons.findByCodeIgnoreCase(anyString())).thenReturn(Optional.empty());
    }

    private static Coupon coupon(String code, CouponType type, String value, String minOrder) {
        var c = new Coupon();
        c.setCode(code);
        c.setType(type);
        c.setValue(new BigDecimal(value));
        c.setMinOrder(new BigDecimal(minOrder));
        return c;
    }

    @Test
    void standardShippingIsFreeOverThreshold() {
        assertThat(pricing.shipping(ShippingMethod.STANDARD, new BigDecimal("74.99"))).isEqualByComparingTo("5.99");
        assertThat(pricing.shipping(ShippingMethod.STANDARD, new BigDecimal("75.00"))).isEqualByComparingTo("0");
        assertThat(pricing.shipping(ShippingMethod.EXPRESS, new BigDecimal("500"))).isEqualByComparingTo("14.99");
        assertThat(pricing.shipping(ShippingMethod.PICKUP, BigDecimal.ONE)).isEqualByComparingTo("0");
    }

    @Test
    void percentCouponTaxAndTotal() {
        when(coupons.findByCodeIgnoreCase("WELCOME10")).thenReturn(Optional.of(coupon("WELCOME10", CouponType.PERCENT, "10", "0")));
        var t = pricing.totals(new BigDecimal("100.00"), "WELCOME10", ShippingMethod.STANDARD, 0, 0);
        assertThat(t.discount()).isEqualByComparingTo("10.00");
        assertThat(t.shipping()).isEqualByComparingTo("0");           // 90 ≥ 75
        assertThat(t.tax()).isEqualByComparingTo("7.20");             // 8% of 90
        assertThat(t.total()).isEqualByComparingTo("97.20");
        assertThat(t.pointsToEarn()).isEqualTo(90);
        assertThat(t.couponMessage()).isEqualTo("WELCOME10 applied");
    }

    @Test
    void fixedCouponNeverExceedsSubtotalAndRespectsMinimum() {
        when(coupons.findByCodeIgnoreCase("BIG")).thenReturn(Optional.of(coupon("BIG", CouponType.FIXED, "50", "0")));
        when(coupons.findByCodeIgnoreCase("MIN")).thenReturn(Optional.of(coupon("MIN", CouponType.FIXED, "5", "200")));
        assertThat(pricing.applyCoupon("BIG", new BigDecimal("30")).discount()).isEqualByComparingTo("30");
        var min = pricing.applyCoupon("MIN", new BigDecimal("100"));
        assertThat(min.coupon()).isNull();
        assertThat(min.message()).contains("Spend $200");
    }

    @Test
    void expiredAndUnknownCouponsAreRejected() {
        var expired = coupon("OLD", CouponType.PERCENT, "10", "0");
        expired.setExpiresAt(Instant.now().minusSeconds(60));
        when(coupons.findByCodeIgnoreCase("OLD")).thenReturn(Optional.of(expired));
        assertThat(pricing.applyCoupon("OLD", BigDecimal.TEN).message()).contains("expired");
        assertThat(pricing.applyCoupon("NOPE", BigDecimal.TEN).message()).isEqualTo("Coupon not found");
    }

    @Test
    void pointsAreCappedByBalanceAndHalfTheOrder() {
        // pre-total = 20 + 5.99 + 1.60 = 27.59 → at most 50% = 1379 points
        var t = pricing.totals(new BigDecimal("20.00"), null, ShippingMethod.STANDARD, 5000, 4000);
        assertThat(t.pointsRedeemed()).isEqualTo(1379);
        assertThat(t.pointsDiscount()).isEqualByComparingTo("13.79");
        var limitedByBalance = pricing.totals(new BigDecimal("20.00"), null, ShippingMethod.STANDARD, 5000, 300);
        assertThat(limitedByBalance.pointsRedeemed()).isEqualTo(300);
    }
}
