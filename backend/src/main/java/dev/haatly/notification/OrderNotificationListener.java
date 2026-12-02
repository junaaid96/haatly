package dev.haatly.notification;

import dev.haatly.order.OrderEvents.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Map;

/** Turns order domain events into persisted notifications and real-time SSE pushes. */
@Component
public class OrderNotificationListener {
    private final NotificationService notifications;
    private final StreamService stream;

    public OrderNotificationListener(NotificationService notifications, StreamService stream) {
        this.notifications = notifications;
        this.stream = stream;
    }

    @EventListener
    public void onPlaced(OrderPlaced e) {
        notifications.notify(e.userId(), "ORDER", "Order " + e.orderNumber() + " confirmed",
                "Thanks! We've received your order of $" + e.total() + ". You'll earn " + e.pointsToEarn()
                        + " points when it's delivered.", link(e.orderNumber()));
    }

    @EventListener
    public void onStatusChanged(OrderStatusChanged e) {
        var pretty = e.status().name().replace('_', ' ').toLowerCase(Locale.ROOT);
        pretty = Character.toUpperCase(pretty.charAt(0)) + pretty.substring(1);
        notifications.notify(e.userId(), "ORDER_STATUS", "Order " + e.orderNumber() + ": " + pretty, e.message(), link(e.orderNumber()));
        var payload = Map.of("orderNumber", e.orderNumber(), "status", e.status().name(), "message", e.message());
        NotificationService.afterCommit(() -> stream.push(e.userId(), "order", payload));
    }

    private static String link(String orderNumber) {
        return "/account/orders/" + orderNumber;
    }
}
