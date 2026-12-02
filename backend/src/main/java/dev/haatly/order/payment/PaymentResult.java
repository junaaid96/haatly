package dev.haatly.order.payment;

import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentStatus;
public record PaymentResult(PaymentStatus paymentStatus, OrderStatus orderStatus, String reference, String cardLast4,
                            String note) {
}
