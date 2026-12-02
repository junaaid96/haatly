package dev.haatly.order.payment;

import dev.haatly.common.ApiException;
import dev.haatly.order.PaymentMethod;
import dev.haatly.order.dto.OrderDtos.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** Picks the {@link PaymentProcessor} strategy for the chosen payment method (open for new methods). */
@Service
public class PaymentGateway {
    private final Map<PaymentMethod, PaymentProcessor> processors = new EnumMap<>(PaymentMethod.class);

    public PaymentGateway(List<PaymentProcessor> processors) {
        processors.forEach(p -> this.processors.put(p.method(), p));
    }

    public PaymentResult pay(PaymentMethod method, BigDecimal amount, CardDetails card) {
        var processor = processors.get(method);
        if (processor == null) throw ApiException.badRequest("Unsupported payment method " + method);
        return processor.process(amount, card);
    }
}
