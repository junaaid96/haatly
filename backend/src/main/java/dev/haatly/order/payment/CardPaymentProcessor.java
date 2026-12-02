package dev.haatly.order.payment;

import dev.haatly.common.ApiException;
import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentMethod;
import dev.haatly.order.PaymentStatus;
import dev.haatly.order.dto.OrderDtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.UUID;

/** Simulated card gateway: Luhn validation, a deterministic decline card (…0002) and a fake capture reference. */
@Component
public class CardPaymentProcessor implements PaymentProcessor {
    static final String DECLINE_SUFFIX = "0002";

    @Override
    public PaymentMethod method() {
        return PaymentMethod.CARD;
    }

    @Override
    public PaymentResult process(BigDecimal amount, CardDetails card) {
        if (card == null) throw ApiException.badRequest("Card details are required");
        var digits = card.number().replaceAll("\\D", "");
        if (!luhnValid(digits)) throw ApiException.badRequest("Card number is invalid");
        if (!expiryValid(card.expiry(), YearMonth.now(ZoneOffset.UTC))) throw ApiException.badRequest("Card has expired or the expiry is invalid (use MM/YY)");
        if (card.cvc() == null || !card.cvc().matches("\\d{3,4}")) throw ApiException.badRequest("CVC must be 3 or 4 digits");
        if (digits.endsWith(DECLINE_SUFFIX)) {
            throw new ApiException(HttpStatus.PAYMENT_REQUIRED, "Payment declined",
                    "Your card was declined (simulated). Try 4242 4242 4242 4242.");
        }
        var last4 = digits.substring(digits.length() - 4);
        var ref = "pay_" + UUID.randomUUID().toString().replace("-", "").substring(0, 18);
        return new PaymentResult(PaymentStatus.PAID, OrderStatus.PAID, ref, last4,
                "Payment of $" + amount + " captured with card ending " + last4);
    }

    static boolean expiryValid(String expiry, YearMonth now) {
        if (expiry == null) return false;
        var m = java.util.regex.Pattern.compile("^(0[1-9]|1[0-2])/(\\d{2})$").matcher(expiry.trim());
        if (!m.matches()) return false;
        var ym = YearMonth.of(2000 + Integer.parseInt(m.group(2)), Integer.parseInt(m.group(1)));
        return !ym.isBefore(now);
    }

    static boolean luhnValid(String digits) {
        if (digits == null || digits.length() < 12 || digits.length() > 19) return false;
        int sum = 0;
        boolean alt = false;
        for (int i = digits.length() - 1; i >= 0; i--) {
            int n = digits.charAt(i) - '0';
            if (alt) {
                n *= 2;
                if (n > 9) n -= 9;
            }
            sum += n;
            alt = !alt;
        }
        return sum % 10 == 0;
    }
}
