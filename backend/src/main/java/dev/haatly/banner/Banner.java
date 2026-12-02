package dev.haatly.banner;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "banners")
@Getter
@Setter
public class Banner {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String subtitle;
    private String ctaLabel;
    private String ctaLink;
    private String accent = "#ea580c";
    private String emoji;
    private boolean active = true;
    private int sortOrder;
    private Instant createdAt = Instant.now();
}
