package dev.haatly.order;

import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class OrderWorkflowTest {

    private static Order order(OrderStatus status, Instant deliveredAt) {
        var o = new Order();
        o.setStatus(status);
        o.setCreatedAt(Instant.now().minus(Duration.ofDays(90)));
        if (deliveredAt != null) {
            var e = new OrderEvent();
            e.setStatus(OrderStatus.DELIVERED);
            e.setCreatedAt(deliveredAt);
            o.getEvents().add(e);
        }
        return o;
    }

    @Test
    void adminTransitionsFollowTheLifecycle() {
        assertThat(OrderWorkflow.canTransition(OrderStatus.PAID, OrderStatus.PROCESSING)).isTrue();
        assertThat(OrderWorkflow.canTransition(OrderStatus.PROCESSING, OrderStatus.SHIPPED)).isTrue();
        assertThat(OrderWorkflow.canTransition(OrderStatus.SHIPPED, OrderStatus.CANCELLED)).isFalse();
        assertThat(OrderWorkflow.canTransition(OrderStatus.DELIVERED, OrderStatus.PENDING)).isFalse();
        assertThat(OrderWorkflow.nextStatuses(OrderStatus.RETURN_REQUESTED))
                .containsExactlyInAnyOrder(OrderStatus.REFUNDED, OrderStatus.DELIVERED);
        assertThat(OrderWorkflow.nextStatuses(OrderStatus.REFUNDED)).isEmpty();
    }

    @Test
    void customersCanCancelOnlyBeforeShipping() {
        assertThat(OrderWorkflow.canCancel(order(OrderStatus.PAID, null))).isTrue();
        assertThat(OrderWorkflow.canCancel(order(OrderStatus.PROCESSING, null))).isTrue();
        assertThat(OrderWorkflow.canCancel(order(OrderStatus.SHIPPED, null))).isFalse();
    }

    @Test
    void returnsAllowedWithinThirtyDaysOfDeliveryOnce() {
        var now = Instant.now();
        assertThat(OrderWorkflow.canRequestReturn(order(OrderStatus.DELIVERED, now.minus(Duration.ofDays(3))), now)).isTrue();
        assertThat(OrderWorkflow.canRequestReturn(order(OrderStatus.DELIVERED, now.minus(Duration.ofDays(31))), now)).isFalse();
        assertThat(OrderWorkflow.canRequestReturn(order(OrderStatus.SHIPPED, null), now)).isFalse();
        var alreadyRequested = order(OrderStatus.DELIVERED, now);
        alreadyRequested.setReturnReason("Too big");
        assertThat(OrderWorkflow.canRequestReturn(alreadyRequested, now)).isFalse();
    }
}
