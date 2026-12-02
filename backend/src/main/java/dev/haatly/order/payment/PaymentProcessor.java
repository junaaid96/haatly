package dev.haatly.order.payment;

import dev.haatly.order.PaymentMethod;
import dev.haatly.order.dto.OrderDtos.*;
import java.math.BigDecimal;

/** Strategy for one payment method. Implementations are simulated; no real money moves. */
public interface PaymentProcessor {
    PaymentMethod method();

    PaymentResult process(BigDecimal amount, CardDetails card);
}
