package dev.haatly.loyalty;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "loyalty_transactions")
@Getter
@Setter
public class LoyaltyTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id")
    private Long userId;
    private int points;
    private String reason;
    @Column(name = "order_id")
    private Long orderId;
    private Instant createdAt = Instant.now();
}
