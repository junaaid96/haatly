package dev.haatly.order;

import dev.haatly.common.PageResponse;
import dev.haatly.order.dto.OrderDtos.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/orders")
@Tag(name = "Admin · Orders")
public class AdminOrderController {
    private final OrderService orders;

    public AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    PageResponse<OrderSummary> orders(@RequestParam(required = false) OrderStatus status, @RequestParam(required = false) String q,
                                      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return orders.adminList(status, q, page, size);
    }

    @GetMapping("/{number}")
    OrderDto order(@PathVariable String number) {
        return orders.adminGet(number);
    }

    @PatchMapping("/{number}/status")
    OrderDto updateStatus(@PathVariable String number, @Valid @RequestBody StatusUpdateRequest req) {
        return orders.adminUpdateStatus(number, req);
    }
}
