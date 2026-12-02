package dev.haatly.coupon;

import dev.haatly.coupon.dto.CouponDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@Tag(name = "Coupons")
public class CouponController {
    private final CouponService coupons;

    public CouponController(CouponService coupons) {
        this.coupons = coupons;
    }

    @GetMapping("/api/coupons/active")
    List<CouponDto> active() {
        return coupons.active();
    }
}
