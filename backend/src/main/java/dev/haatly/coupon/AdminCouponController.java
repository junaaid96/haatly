package dev.haatly.coupon;

import dev.haatly.coupon.dto.CouponDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
@Tag(name = "Admin · Coupons")
public class AdminCouponController {
    private final CouponService coupons;

    public AdminCouponController(CouponService coupons) {
        this.coupons = coupons;
    }

    @GetMapping
    List<CouponDto> coupons() {
        return coupons.all();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CouponDto createCoupon(@Valid @RequestBody CouponRequest req) {
        return coupons.create(req);
    }

    @PutMapping("/{id}")
    CouponDto updateCoupon(@PathVariable Long id, @Valid @RequestBody CouponRequest req) {
        return coupons.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteCoupon(@PathVariable Long id) {
        coupons.delete(id);
    }
}
