package dev.haatly.notification;

import dev.haatly.notification.dto.NotificationDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@Transactional
public class NotificationService {
    private final NotificationRepository repo;
    private final StreamService stream;

    public NotificationService(NotificationRepository repo, StreamService stream) {
        this.repo = repo;
        this.stream = stream;
    }

    public void notify(Long userId, String type, String title, String message, String link) {
        var n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setLink(link);
        repo.save(n);
        afterCommit(() -> stream.push(userId, "notification", toDto(n)));
    }

    @Transactional(readOnly = true)
    public NotificationFeed feed(Long userId) {
        return new NotificationFeed(repo.countByUserIdAndReadFalse(userId),
                repo.findTop30ByUserIdOrderByCreatedAtDesc(userId).stream().map(NotificationService::toDto).toList());
    }

    public void markAllRead(Long userId) {
        repo.markAllRead(userId);
    }

    public static void afterCommit(Runnable r) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    r.run();
                }
            });
        } else {
            r.run();
        }
    }

    private static NotificationDto toDto(Notification n) {
        return new NotificationDto(n.getId(), n.getType(), n.getTitle(), n.getMessage(), n.getLink(), n.isRead(), n.getCreatedAt());
    }
}
