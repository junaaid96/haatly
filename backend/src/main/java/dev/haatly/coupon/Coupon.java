package dev.haatly.coupon;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "coupons")
@Getter
@Setter
public class Coupon {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String code;
    private String description;
    @Enumerated(EnumType.STRING)
    private CouponType type;
    private BigDecimal value;
    private BigDecimal minOrder = BigDecimal.ZERO;
    private Integer maxUses;
    private int usedCount;
    private Instant expiresAt;
    private boolean active = true;
    private Instant createdAt = Instant.now();
}
