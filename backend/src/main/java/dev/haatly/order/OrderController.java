package dev.haatly.order;

import dev.haatly.common.PageResponse;
import dev.haatly.order.dto.OrderDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Orders")
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping("/checkout/quote")
    QuoteDto quote(Authentication a, @Valid @RequestBody QuoteRequest req) {
        return orders.quote(CurrentUser.require(a), req);
    }

    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    OrderDto checkout(Authentication a, @Valid @RequestBody CheckoutRequest req) {
        return orders.checkout(CurrentUser.require(a), req);
    }

    @GetMapping("/orders")
    PageResponse<OrderSummary> orders(Authentication a, @RequestParam(defaultValue = "0") int page,
                                      @RequestParam(defaultValue = "10") int size) {
        return orders.myOrders(CurrentUser.require(a), page, size);
    }

    @GetMapping("/orders/{number}")
    OrderDto order(Authentication a, @PathVariable String number) {
        return orders.myOrder(CurrentUser.require(a), number);
    }

    @PostMapping("/orders/{number}/cancel")
    OrderDto cancel(Authentication a, @PathVariable String number) {
        return orders.cancel(CurrentUser.require(a), number);
    }

    @PostMapping("/orders/{number}/return")
    OrderDto requestReturn(Authentication a, @PathVariable String number, @Valid @RequestBody ReturnRequest req) {
        return orders.requestReturn(CurrentUser.require(a), number, req.reason());
    }
}
