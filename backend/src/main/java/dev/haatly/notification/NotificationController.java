package dev.haatly.notification;

import dev.haatly.notification.dto.NotificationDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api")
@Tag(name = "Notifications")
public class NotificationController {
    private final NotificationService notifications;
    private final StreamService stream;

    public NotificationController(NotificationService notifications, StreamService stream) {
        this.notifications = notifications;
        this.stream = stream;
    }

    @GetMapping("/notifications")
    NotificationFeed notifications(Authentication a) {
        return notifications.feed(CurrentUser.require(a));
    }

    @PostMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void readAll(Authentication a) {
        notifications.markAllRead(CurrentUser.require(a));
    }

    /** Real-time order status and notification stream (Server-Sent Events). */
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    SseEmitter stream(Authentication a) {
        return stream.subscribe(CurrentUser.require(a));
    }
}
