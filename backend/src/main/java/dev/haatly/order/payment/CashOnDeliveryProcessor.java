package dev.haatly.order.payment;

import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentMethod;
import dev.haatly.order.PaymentStatus;
import dev.haatly.order.dto.OrderDtos.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CashOnDeliveryProcessor implements PaymentProcessor {
    @Override
    public PaymentMethod method() {
        return PaymentMethod.CASH_ON_DELIVERY;
    }

    @Override
    public PaymentResult process(BigDecimal amount, CardDetails card) {
        return new PaymentResult(PaymentStatus.PENDING, OrderStatus.PROCESSING, null, null,
                "Cash on delivery confirmed; preparing your parcel");
    }
}
