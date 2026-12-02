package dev.haatly.cart;

import dev.haatly.catalog.ProductVariant;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "cart_items")
@Getter
@Setter
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Cart cart;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private ProductVariant variant;
    private int quantity;
    private Instant addedAt = Instant.now();
}
