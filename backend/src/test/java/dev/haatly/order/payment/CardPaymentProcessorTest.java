package dev.haatly.order.payment;

import dev.haatly.common.ApiException;
import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentStatus;
import dev.haatly.order.dto.OrderDtos.CardDetails;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.YearMonth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CardPaymentProcessorTest {
    private final CardPaymentProcessor processor = new CardPaymentProcessor();
    private static final String FUTURE = "12/" + (YearMonth.now().getYear() % 100 + 3);

    @Test
    void capturesValidCard() {
        var result = processor.process(new BigDecimal("42.00"), new CardDetails("4242 4242 4242 4242", FUTURE, "123", "Ada"));
        assertThat(result.paymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(result.orderStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(result.cardLast4()).isEqualTo("4242");
        assertThat(result.reference()).startsWith("pay_");
    }

    @Test
    void declinesTheTestDeclineCard() {
        assertThatThrownBy(() -> processor.process(BigDecimal.TEN, new CardDetails("4000 0000 0000 0002", FUTURE, "123", "Ada")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("declined");
    }

    @Test
    void rejectsBadNumberExpiryAndCvc() {
        assertThatThrownBy(() -> processor.process(BigDecimal.TEN, new CardDetails("4242 4242 4242 4241", FUTURE, "123", "Ada")))
                .hasMessageContaining("invalid");
        assertThatThrownBy(() -> processor.process(BigDecimal.TEN, new CardDetails("4242 4242 4242 4242", "01/20", "123", "Ada")))
                .hasMessageContaining("expired");
        assertThatThrownBy(() -> processor.process(BigDecimal.TEN, new CardDetails("4242 4242 4242 4242", FUTURE, "12", "Ada")))
                .hasMessageContaining("CVC");
    }

    @Test
    void luhnAndExpiryRules() {
        assertThat(CardPaymentProcessor.luhnValid("4242424242424242")).isTrue();
        assertThat(CardPaymentProcessor.luhnValid("1234")).isFalse();
        var now = YearMonth.of(2026, 12);
        assertThat(CardPaymentProcessor.expiryValid("12/26", now)).isTrue();
        assertThat(CardPaymentProcessor.expiryValid("11/26", now)).isFalse();
        assertThat(CardPaymentProcessor.expiryValid("13/30", now)).isFalse();
    }
}
