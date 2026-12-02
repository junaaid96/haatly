package dev.haatly.order;

import dev.haatly.cart.CartService;
import dev.haatly.catalog.ProductVariantRepository;
import dev.haatly.common.ApiException;
import dev.haatly.common.PageResponse;
import dev.haatly.loyalty.LoyaltyService;
import dev.haatly.order.dto.OrderDtos.*;
import dev.haatly.order.payment.PaymentGateway;
import dev.haatly.user.AddressService;
import dev.haatly.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@Transactional
public class OrderService {
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orders;
    private final UserRepository users;
    private final CartService carts;
    private final AddressService addresses;
    private final PricingService pricing;
    private final LoyaltyService loyalty;
    private final PaymentGateway payments;
    private final ApplicationEventPublisher events;
    private final OrderMapper mapper;
    private final ProductVariantRepository variants;

    public OrderService(OrderRepository orders, UserRepository users, CartService carts, AddressService addresses,
                        PricingService pricing, LoyaltyService loyalty, PaymentGateway payments,
                        ApplicationEventPublisher events, OrderMapper mapper, ProductVariantRepository variants) {
        this.variants = variants;
        this.orders = orders;
        this.users = users;
        this.carts = carts;
        this.addresses = addresses;
        this.pricing = pricing;
        this.loyalty = loyalty;
        this.payments = payments;
        this.events = events;
        this.mapper = mapper;
    }

    public QuoteDto quote(Long userId, QuoteRequest req) {
        var user = users.findById(userId).orElseThrow();
        var cart = carts.get(Optional.of(userId), null);
        var t = pricing.totals(cart.subtotal(), req.couponCode(), req.shippingMethod(), req.pointsToRedeem(), user.getLoyaltyPoints());
        return new QuoteDto(t.subtotal(), t.discount(), t.coupon() == null ? null : t.coupon().getCode(), t.couponMessage(),
                t.shipping(), t.tax(), t.pointsRedeemed(), t.pointsDiscount(), user.getLoyaltyPoints(), t.total(),
                t.pointsToEarn(), cart.itemCount());
    }

    public OrderDto checkout(Long userId, CheckoutRequest req) {
        var user = users.findById(userId).orElseThrow();
        var cart = carts.resolve(Optional.of(userId), null);
        if (cart.getItems().isEmpty()) throw ApiException.badRequest("Your cart is empty");

        AddressRequest ship;
        if (req.addressId() != null) {
            var a = addresses.require(userId, req.addressId());
            ship = new AddressRequest(a.getLabel(), a.getFullName(), a.getPhone(), a.getLine1(), a.getLine2(), a.getCity(),
                    a.getState(), a.getPostalCode(), a.getCountry(), false);
        } else if (req.address() != null) {
            ship = req.address();
            addresses.create(userId, ship);
        } else {
            throw ApiException.badRequest("A shipping address is required");
        }

        var order = new Order();
        order.setUser(user);
        order.setOrderNumber(newOrderNumber());
        BigDecimal subtotal = BigDecimal.ZERO;
        for (var item : cart.getItems()) {
            var v = item.getVariant();
            var p = v.getProduct();
            if (!p.isActive()) throw ApiException.badRequest(p.getName() + " is no longer available");
            if (v.getStock() < item.getQuantity()) {
                throw ApiException.conflict("Only " + v.getStock() + " left of " + p.getName() + " (" + v.getName() + ")");
            }
            v.setStock(v.getStock() - item.getQuantity());
            p.setSoldCount(p.getSoldCount() + item.getQuantity());
            var oi = new OrderItem();
            oi.setProductId(p.getId());
            oi.setVariantId(v.getId());
            oi.setProductName(p.getName());
            oi.setProductSlug(p.getSlug());
            oi.setVariantName(v.getName());
            oi.setSku(v.getSku());
            oi.setImageUrl(p.primaryImage());
            oi.setUnitPrice(v.getPrice());
            oi.setQuantity(item.getQuantity());
            oi.setLineTotal(v.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            subtotal = subtotal.add(oi.getLineTotal());
            order.addItem(oi);
        }

        var t = pricing.totals(subtotal, req.couponCode(), req.shippingMethod(), req.pointsToRedeem(), user.getLoyaltyPoints());
        if (req.couponCode() != null && !req.couponCode().isBlank() && t.coupon() == null) {
            throw ApiException.badRequest(t.couponMessage());
        }
        order.setSubtotal(t.subtotal());
        order.setDiscount(t.discount());
        order.setShipping(t.shipping());
        order.setTax(t.tax());
        order.setPointsRedeemed(t.pointsRedeemed());
        order.setPointsDiscount(t.pointsDiscount());
        order.setTotal(t.total());
        order.setPointsEarned(t.pointsToEarn());
        order.setShippingMethod(req.shippingMethod());
        order.setShipFullName(ship.fullName());
        order.setShipPhone(ship.phone());
        order.setShipLine1(ship.line1());
        order.setShipLine2(ship.line2());
        order.setShipCity(ship.city());
        order.setShipState(ship.state());
        order.setShipPostalCode(ship.postalCode());
        order.setShipCountry(ship.country());
        order.setPaymentMethod(req.paymentMethod());

        order.addEvent(OrderStatus.PENDING, "Order placed");
        var payment = payments.pay(req.paymentMethod(), t.total(), req.card());
        order.setPaymentStatus(payment.paymentStatus());
        order.setPaymentRef(payment.reference());
        order.setCardLast4(payment.cardLast4());
        order.setStatus(payment.orderStatus());
        order.addEvent(payment.orderStatus(), payment.note());
        if (t.coupon() != null) {
            t.coupon().setUsedCount(t.coupon().getUsedCount() + 1);
            order.setCouponCode(t.coupon().getCode());
        }
        orders.save(order);
        if (t.pointsRedeemed() > 0) {
            loyalty.record(user, -t.pointsRedeemed(), "Redeemed on order " + order.getOrderNumber(), order.getId());
        }
        carts.clear(cart);
        events.publishEvent(new OrderEvents.OrderPlaced(userId, order.getOrderNumber(), order.getTotal(), order.getPointsEarned()));
        return mapper.order(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderSummary> myOrders(Long userId, int page, int size) {
        return PageResponse.of(orders.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, Math.min(size, 50))),
                mapper::orderSummary);
    }

    @Transactional(readOnly = true)
    public OrderDto myOrder(Long userId, String number) {
        var o = require(number);
        if (!o.getUser().getId().equals(userId)) throw ApiException.notFound("Order");
        return mapper.order(o);
    }

    public OrderDto cancel(Long userId, String number) {
        var o = require(number);
        if (!o.getUser().getId().equals(userId)) throw ApiException.notFound("Order");
        if (!OrderWorkflow.canCancel(o)) throw ApiException.conflict("This order can no longer be cancelled");
        applyStatus(o, OrderStatus.CANCELLED, "Cancelled by customer", null);
        return mapper.order(o);
    }

    public OrderDto requestReturn(Long userId, String number, String reason) {
        var o = require(number);
        if (!o.getUser().getId().equals(userId)) throw ApiException.notFound("Order");
        if (!OrderWorkflow.canRequestReturn(o, Instant.now())) {
            throw ApiException.conflict("Returns are only possible within 30 days of delivery");
        }
        o.setReturnReason(reason.trim());
        applyStatus(o, OrderStatus.RETURN_REQUESTED, "Return requested: " + reason.trim(), null);
        return mapper.order(o);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderSummary> adminList(OrderStatus status, String q, int page, int size) {
        var pageable = PageRequest.of(page, Math.min(size, 100), Sort.by("createdAt").descending());
        return PageResponse.of(orders.adminSearch(status, q == null || q.isBlank() ? null : q.trim(), pageable), mapper::orderSummary);
    }

    @Transactional(readOnly = true)
    public OrderDto adminGet(String number) {
        return mapper.order(require(number));
    }

    public OrderDto adminUpdateStatus(String number, StatusUpdateRequest req) {
        var o = require(number);
        if (!OrderWorkflow.canTransition(o.getStatus(), req.status())) {
            throw ApiException.conflict("Cannot move an order from " + o.getStatus() + " to " + req.status());
        }
        applyStatus(o, req.status(), req.note(), req.trackingNumber());
        return mapper.order(o);
    }

    private void applyStatus(Order o, OrderStatus status, String note, String tracking) {
        var user = o.getUser();
        o.setStatus(status);
        switch (status) {
            case PAID -> o.setPaymentStatus(PaymentStatus.PAID);
            case SHIPPED -> o.setTrackingNumber(tracking != null && !tracking.isBlank() ? tracking
                    : "HT" + (100000000 + RANDOM.nextInt(899999999)));
            case DELIVERED -> {
                if (o.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) o.setPaymentStatus(PaymentStatus.PAID);
                var firstDelivery = o.getEvents().stream().noneMatch(e -> e.getStatus() == OrderStatus.DELIVERED);
                if (firstDelivery) loyalty.record(user, o.getPointsEarned(), "Earned on order " + o.getOrderNumber(), o.getId());
            }
            case CANCELLED, REFUNDED -> {
                var wasDelivered = o.getEvents().stream().anyMatch(e -> e.getStatus() == OrderStatus.DELIVERED);
                restock(o);
                if (o.getPaymentStatus() == PaymentStatus.PAID) o.setPaymentStatus(PaymentStatus.REFUNDED);
                if (wasDelivered && o.getPointsEarned() > 0) {
                    loyalty.record(user, -o.getPointsEarned(), "Points reversed for refunded order " + o.getOrderNumber(), o.getId());
                }
                if (o.getPointsRedeemed() > 0) {
                    loyalty.record(user, o.getPointsRedeemed(), "Points returned for order " + o.getOrderNumber(), o.getId());
                }
            }
            default -> {
            }
        }
        var message = switch (status) {
            case PAID -> "Payment received.";
            case PROCESSING -> "We're packing your order.";
            case SHIPPED -> "Your order is on its way. Tracking: " + o.getTrackingNumber();
            case OUT_FOR_DELIVERY -> "Your parcel is out for delivery today.";
            case DELIVERED -> o.getReturnReason() != null
                    ? "Your return request was reviewed and declined. Contact us if you have questions."
                    : "Delivered! You earned " + o.getPointsEarned() + " loyalty points.";
            case CANCELLED -> "Your order was cancelled and any payment refunded.";
            case RETURN_REQUESTED -> "We received your return request and will review it shortly.";
            case REFUNDED -> "Your refund has been issued.";
            case PENDING -> "Order pending.";
        };
        o.addEvent(status, note == null || note.isBlank() ? message : note);
        events.publishEvent(new OrderEvents.OrderStatusChanged(user.getId(), o.getOrderNumber(), status, message));
    }

    private void restock(Order o) {
        for (var item : o.getItems()) {
            if (item.getVariantId() == null) continue;
            variants.findById(item.getVariantId()).ifPresent(variant -> {
                variant.setStock(variant.getStock() + item.getQuantity());
                variant.getProduct().setSoldCount(Math.max(0, variant.getProduct().getSoldCount() - item.getQuantity()));
            });
        }
    }

    private Order require(String number) {
        return orders.findByOrderNumber(number).orElseThrow(() -> ApiException.notFound("Order"));
    }

    static String newOrderNumber() {
        var date = LocalDate.now(ZoneOffset.UTC).format(DateTimeFormatter.ofPattern("yyMMdd"));
        var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        var sb = new StringBuilder("HT-").append(date).append('-');
        for (int i = 0; i < 5; i++) sb.append(chars.charAt(RANDOM.nextInt(chars.length())));
        return sb.toString();
    }
}
