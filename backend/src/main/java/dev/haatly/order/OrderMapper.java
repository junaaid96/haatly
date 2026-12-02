package dev.haatly.order;

import dev.haatly.order.dto.OrderDtos.*;
import org.springframework.stereotype.Component;

import java.time.Instant;

/** Maps orders to API records. */
@Component
public class OrderMapper {

    public OrderSummary orderSummary(Order o) {
        return new OrderSummary(o.getOrderNumber(), o.getStatus(), o.getTotal(),
                o.getItems().stream().mapToInt(OrderItem::getQuantity).sum(),
                o.getItems().isEmpty() ? null : o.getItems().getFirst().getImageUrl(), o.getCreatedAt(),
                o.getUser().getEmail(), o.getUser().getFullName(), o.getPaymentStatus().name());
    }

    public OrderDto order(Order o) {
        var address = new AddressDto(null, null, o.getShipFullName(), o.getShipPhone(), o.getShipLine1(), o.getShipLine2(),
                o.getShipCity(), o.getShipState(), o.getShipPostalCode(), o.getShipCountry(), false);
        var items = o.getItems().stream().map(i -> new OrderItemDto(i.getProductId(), i.getProductName(), i.getProductSlug(),
                i.getVariantName(), i.getSku(), i.getImageUrl(), i.getUnitPrice(), i.getQuantity(), i.getLineTotal())).toList();
        var events = o.getEvents().stream().map(e -> new OrderEventDto(e.getStatus(), e.getNote(), e.getCreatedAt())).toList();
        return new OrderDto(o.getOrderNumber(), o.getStatus(), o.getSubtotal(), o.getDiscount(), o.getPointsDiscount(),
                o.getShipping(), o.getTax(), o.getTotal(), o.getCouponCode(), o.getPointsRedeemed(), o.getPointsEarned(),
                o.getShippingMethod(), address, o.getPaymentMethod(), o.getPaymentStatus().name(), o.getPaymentRef(),
                o.getCardLast4(), o.getTrackingNumber(), o.getCreatedAt(), items, events, o.getUser().getEmail(),
                o.getUser().getFullName(), o.getReturnReason(), OrderWorkflow.canCancel(o),
                OrderWorkflow.canRequestReturn(o, Instant.now()), OrderWorkflow.nextStatuses(o.getStatus()));
    }
}
