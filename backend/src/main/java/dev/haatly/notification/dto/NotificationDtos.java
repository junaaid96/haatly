package dev.haatly.notification.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.List;

public final class NotificationDtos {
    private NotificationDtos() {
    }

    public record NotificationDto(Long id, String type, String title, String message, String link, boolean read,
                                  Instant createdAt) {
    }

    public record NotificationFeed(long unread, List<NotificationDto> items) {
    }
}
