package dev.haatly.notification;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "notifications")
@Getter
@Setter
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id")
    private Long userId;
    private String type;
    private String title;
    private String message;
    private String link;
    @Column(name = "is_read")
    private boolean read;
    private Instant createdAt = Instant.now();
}
