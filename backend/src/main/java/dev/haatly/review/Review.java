package dev.haatly.review;

import dev.haatly.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "reviews")
@Getter
@Setter
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "product_id")
    private Long productId;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User user;
    private int rating;
    private String title;
    private String body;
    private boolean verified;
    private Instant createdAt = Instant.now();
}
