package dev.haatly.order;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * The order state machine: which transitions an admin may make, and what a customer may do
 * (cancel before shipping, request a return within the return window after delivery).
 */
public final class OrderWorkflow {
    public static final Duration RETURN_WINDOW = Duration.ofDays(30);
    private static final Set<OrderStatus> CANCELLABLE = EnumSet.of(OrderStatus.PENDING, OrderStatus.PAID, OrderStatus.PROCESSING);
    private static final Map<OrderStatus, Set<OrderStatus>> ADMIN_TRANSITIONS = new EnumMap<>(OrderStatus.class);

    static {
        ADMIN_TRANSITIONS.put(OrderStatus.PENDING, EnumSet.of(OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.CANCELLED));
        ADMIN_TRANSITIONS.put(OrderStatus.PAID, EnumSet.of(OrderStatus.PROCESSING, OrderStatus.CANCELLED));
        ADMIN_TRANSITIONS.put(OrderStatus.PROCESSING, EnumSet.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED));
        ADMIN_TRANSITIONS.put(OrderStatus.SHIPPED, EnumSet.of(OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED));
        ADMIN_TRANSITIONS.put(OrderStatus.OUT_FOR_DELIVERY, EnumSet.of(OrderStatus.DELIVERED));
        ADMIN_TRANSITIONS.put(OrderStatus.DELIVERED, EnumSet.of(OrderStatus.REFUNDED));
        ADMIN_TRANSITIONS.put(OrderStatus.RETURN_REQUESTED, EnumSet.of(OrderStatus.REFUNDED, OrderStatus.DELIVERED));
        ADMIN_TRANSITIONS.put(OrderStatus.CANCELLED, EnumSet.noneOf(OrderStatus.class));
        ADMIN_TRANSITIONS.put(OrderStatus.REFUNDED, EnumSet.noneOf(OrderStatus.class));
    }

    private OrderWorkflow() {
    }

    public static Set<OrderStatus> nextStatuses(OrderStatus current) {
        return ADMIN_TRANSITIONS.getOrDefault(current, Set.of());
    }

    public static boolean canTransition(OrderStatus from, OrderStatus to) {
        return nextStatuses(from).contains(to);
    }

    public static boolean canCancel(Order order) {
        return CANCELLABLE.contains(order.getStatus());
    }

    public static boolean canRequestReturn(Order order, Instant now) {
        if (order.getStatus() != OrderStatus.DELIVERED || order.getReturnReason() != null) return false;
        var deliveredAt = order.getEvents().stream()
                .filter(e -> e.getStatus() == OrderStatus.DELIVERED)
                .map(OrderEvent::getCreatedAt)
                .max(Instant::compareTo)
                .orElse(order.getCreatedAt());
        return deliveredAt != null && deliveredAt.plus(RETURN_WINDOW).isAfter(now);
    }
}
