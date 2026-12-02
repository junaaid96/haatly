package dev.haatly.coupon;

import dev.haatly.common.ApiException;
import dev.haatly.coupon.dto.CouponDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class CouponService {
    private final CouponRepository coupons;

    public CouponService(CouponRepository coupons) {
        this.coupons = coupons;
    }

    @Transactional(readOnly = true)
    public List<CouponDto> active() {
        var now = Instant.now();
        return coupons.findByActiveTrueOrderByCreatedAtDesc().stream()
                .filter(c -> c.getExpiresAt() == null || c.getExpiresAt().isAfter(now))
                .filter(c -> c.getMaxUses() == null || c.getUsedCount() < c.getMaxUses())
                .map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<CouponDto> all() {
        return coupons.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    public CouponDto create(CouponRequest req) {
        if (coupons.findByCodeIgnoreCase(req.code()).isPresent()) throw ApiException.conflict("Coupon code already exists");
        var c = new Coupon();
        apply(c, req);
        return toDto(coupons.save(c));
    }

    public CouponDto update(Long id, CouponRequest req) {
        var c = coupons.findById(id).orElseThrow(() -> ApiException.notFound("Coupon"));
        apply(c, req);
        return toDto(c);
    }

    public void delete(Long id) {
        coupons.deleteById(id);
    }

    private static void apply(Coupon c, CouponRequest r) {
        c.setCode(r.code().trim().toUpperCase(Locale.ROOT));
        c.setDescription(r.description());
        c.setType(r.type());
        c.setValue(r.value());
        c.setMinOrder(r.minOrder() == null ? BigDecimal.ZERO : r.minOrder());
        c.setMaxUses(r.maxUses());
        c.setExpiresAt(r.expiresAt());
        c.setActive(r.active());
    }

    private CouponDto toDto(Coupon c) {
        return new CouponDto(c.getId(), c.getCode(), c.getDescription(), c.getType(), c.getValue(), c.getMinOrder(),
                c.getMaxUses(), c.getUsedCount(), c.getExpiresAt(), c.isActive());
    }
}
