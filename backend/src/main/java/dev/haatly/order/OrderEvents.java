package dev.haatly.order;

import java.math.BigDecimal;

/** Domain events published by the order module and consumed by notifications (and anything else later). */
public final class OrderEvents {
    private OrderEvents() {
    }

    public record OrderPlaced(Long userId, String orderNumber, BigDecimal total, int pointsToEarn) {
    }

    public record OrderStatusChanged(Long userId, String orderNumber, OrderStatus status, String message) {
    }
}
