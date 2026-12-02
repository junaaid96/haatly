package dev.haatly.alert;

import dev.haatly.catalog.Product;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "product_alerts")
@Getter
@Setter
public class ProductAlert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id")
    private Long userId;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Product product;
    @Enumerated(EnumType.STRING)
    private AlertType type;
    private BigDecimal targetPrice;
    private boolean active = true;
    private Instant createdAt = Instant.now();
    private Instant triggeredAt;
}
