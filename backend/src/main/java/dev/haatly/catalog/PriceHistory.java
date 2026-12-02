package dev.haatly.catalog;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "price_history")
@Getter
@Setter
public class PriceHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "product_id")
    private Long productId;
    private BigDecimal price;
    private Instant recordedAt = Instant.now();

    public static PriceHistory of(Long productId, BigDecimal price, Instant at) {
        var p = new PriceHistory();
        p.productId = productId;
        p.price = price;
        p.recordedAt = at;
        return p;
    }
}
