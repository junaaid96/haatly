package dev.haatly.cart;

import dev.haatly.cart.dto.CartDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/** Cart for guests (X-Cart-Id header) and signed-in users. */
@RestController
@RequestMapping("/api/cart")
@Tag(name = "Cart")
public class CartController {
    static final String CART_HEADER = "X-Cart-Id";
    private final CartService carts;

    public CartController(CartService carts) {
        this.carts = carts;
    }

    @GetMapping
    CartDto get(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId, HttpServletResponse res) {
        return withHeader(carts.get(CurrentUser.id(auth), cartId), res);
    }

    @PostMapping("/items")
    CartDto add(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId,
                @Valid @RequestBody AddItemRequest req, HttpServletResponse res) {
        return withHeader(carts.add(CurrentUser.id(auth), cartId, req), res);
    }

    @PostMapping("/items/bulk")
    CartDto addMany(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId,
                    @Valid @RequestBody BulkAddRequest req, HttpServletResponse res) {
        return withHeader(carts.addAll(CurrentUser.id(auth), cartId, req.items()), res);
    }

    @PatchMapping("/items/{itemId}")
    CartDto update(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId,
                   @PathVariable Long itemId, @Valid @RequestBody UpdateItemRequest req, HttpServletResponse res) {
        return withHeader(carts.update(CurrentUser.id(auth), cartId, itemId, req.quantity()), res);
    }

    @DeleteMapping("/items/{itemId}")
    CartDto remove(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId,
                   @PathVariable Long itemId, HttpServletResponse res) {
        return withHeader(carts.remove(CurrentUser.id(auth), cartId, itemId), res);
    }

    @DeleteMapping
    CartDto clear(Authentication auth, @RequestHeader(value = CART_HEADER, required = false) UUID cartId,
                  HttpServletResponse res) {
        return withHeader(carts.clear(CurrentUser.id(auth), cartId), res);
    }

    @PostMapping("/merge")
    CartDto merge(Authentication auth, @Valid @RequestBody MergeRequest req) {
        return carts.merge(CurrentUser.require(auth), req.guestCartId());
    }

    private static CartDto withHeader(CartDto cart, HttpServletResponse res) {
        res.setHeader(CART_HEADER, cart.id().toString());
        return cart;
    }
}
