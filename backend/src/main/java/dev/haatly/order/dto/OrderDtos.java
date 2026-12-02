package dev.haatly.order.dto;

import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentMethod;
import dev.haatly.order.ShippingMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record AddressRequest(@Size(max = 40) String label,
                                 @NotBlank @Size(max = 120) String fullName,
                                 @NotBlank @Size(max = 40) String phone,
                                 @NotBlank @Size(max = 200) String line1,
                                 @Size(max = 200) String line2,
                                 @NotBlank @Size(max = 80) String city,
                                 @Size(max = 80) String state,
                                 @NotBlank @Size(max = 20) String postalCode,
                                 @NotBlank @Size(max = 60) String country,
                                 boolean makeDefault) {
    }

    public record AddressDto(Long id, String label, String fullName, String phone, String line1, String line2,
                             String city, String state, String postalCode, String country, boolean isDefault) {
    }

    public record QuoteRequest(String couponCode, ShippingMethod shippingMethod, @Min(0) int pointsToRedeem) {
    }

    public record QuoteDto(BigDecimal subtotal, BigDecimal discount, String couponCode, String couponMessage,
                           BigDecimal shipping, BigDecimal tax, int pointsRedeemed, BigDecimal pointsDiscount,
                           int availablePoints, BigDecimal total, int pointsToEarn, int itemCount) {
    }

    public record CardDetails(@NotBlank String number, @NotBlank String expiry, @NotBlank String cvc,
                              @NotBlank String holder) {
    }

    public record CheckoutRequest(Long addressId,
                                  @Valid AddressRequest address,
                                  @NotNull ShippingMethod shippingMethod,
                                  String couponCode,
                                  @Min(0) int pointsToRedeem,
                                  @NotNull PaymentMethod paymentMethod,
                                  @Valid CardDetails card) {
    }

    public record OrderItemDto(Long productId, String productName, String productSlug, String variantName, String sku,
                               String imageUrl, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
    }

    public record OrderEventDto(OrderStatus status, String note, Instant at) {
    }

    public record OrderSummary(String orderNumber, OrderStatus status, BigDecimal total, int itemCount,
                               String firstImage, Instant createdAt, String customerEmail, String customerName,
                               String paymentStatus) {
    }

    public record OrderDto(String orderNumber, OrderStatus status, BigDecimal subtotal, BigDecimal discount,
                           BigDecimal pointsDiscount, BigDecimal shipping, BigDecimal tax, BigDecimal total,
                           String couponCode, int pointsRedeemed, int pointsEarned, ShippingMethod shippingMethod,
                           AddressDto shippingAddress, PaymentMethod paymentMethod, String paymentStatus,
                           String paymentRef, String cardLast4, String trackingNumber, Instant createdAt,
                           List<OrderItemDto> items, List<OrderEventDto> events, String customerEmail,
                           String customerName, String returnReason, boolean canCancel, boolean canReturn,
                           Set<OrderStatus> nextStatuses) {
    }

    public record ReturnRequest(@NotBlank @Size(min = 5, max = 500) String reason) {
    }

    public record StatusUpdateRequest(@NotNull OrderStatus status, @Size(max = 300) String note,
                                      @Size(max = 40) String trackingNumber) {
    }
}
