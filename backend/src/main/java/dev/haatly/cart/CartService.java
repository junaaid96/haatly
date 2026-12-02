package dev.haatly.cart;

import dev.haatly.cart.dto.CartDtos.*;
import dev.haatly.catalog.ProductVariantRepository;
import dev.haatly.common.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class CartService {
    private final CartRepository carts;
    private final ProductVariantRepository variants;

    public CartService(CartRepository carts, ProductVariantRepository variants) {
        this.carts = carts;
        this.variants = variants;
    }

    // ---- Use cases for the web layer: each resolves the cart and mutates it inside one transaction. ----

    public CartDto get(Optional<Long> userId, UUID guestCartId) {
        return view(resolve(userId, guestCartId));
    }

    public CartDto add(Optional<Long> userId, UUID guestCartId, AddItemRequest req) {
        return add(resolve(userId, guestCartId), req);
    }

    public CartDto addAll(Optional<Long> userId, UUID guestCartId, List<AddItemRequest> items) {
        return addAll(resolve(userId, guestCartId), items);
    }

    public CartDto update(Optional<Long> userId, UUID guestCartId, Long itemId, int quantity) {
        return update(resolve(userId, guestCartId), itemId, quantity);
    }

    public CartDto remove(Optional<Long> userId, UUID guestCartId, Long itemId) {
        return remove(resolve(userId, guestCartId), itemId);
    }

    public CartDto clear(Optional<Long> userId, UUID guestCartId) {
        return clear(resolve(userId, guestCartId));
    }

    /** Signed-in users get a persistent cart; guests are identified by the X-Cart-Id header. */
    public Cart resolve(Optional<Long> userId, UUID guestCartId) {
        if (userId.isPresent()) {
            return carts.findByUserId(userId.get()).orElseGet(() -> {
                var c = new Cart();
                c.setUserId(userId.get());
                return carts.save(c);
            });
        }
        if (guestCartId != null) {
            var existing = carts.findById(guestCartId).filter(c -> c.getUserId() == null);
            if (existing.isPresent()) return existing.get();
        }
        return carts.save(new Cart());
    }

    public CartDto view(Cart cart) {
        var items = cart.getItems().stream().map(i -> {
            var v = i.getVariant();
            var p = v.getProduct();
            return new CartItemDto(i.getId(), v.getId(), p.getId(), p.getName(), p.getSlug(), v.getName(),
                    p.primaryImage(), v.getPrice(), i.getQuantity(), v.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())),
                    v.getStock());
        }).toList();
        var subtotal = items.stream().map(CartItemDto::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartDto(cart.getId(), items, items.stream().mapToInt(CartItemDto::quantity).sum(), subtotal);
    }

    public CartDto add(Cart cart, AddItemRequest req) {
        var variant = variants.findById(req.variantId()).orElseThrow(() -> ApiException.notFound("Product option"));
        if (!variant.getProduct().isActive()) throw ApiException.badRequest("This product is no longer available");
        var item = cart.getItems().stream().filter(i -> i.getVariant().getId().equals(variant.getId())).findFirst()
                .orElseGet(() -> {
                    var ci = new CartItem();
                    ci.setCart(cart);
                    ci.setVariant(variant);
                    cart.getItems().add(ci);
                    return ci;
                });
        var qty = Math.min(item.getQuantity() + req.quantity(), 20);
        if (qty > variant.getStock()) {
            throw ApiException.badRequest("Only " + variant.getStock() + " left in stock for " + variant.getProduct().getName());
        }
        item.setQuantity(qty);
        cart.setUpdatedAt(Instant.now());
        return view(carts.save(cart));
    }

    public CartDto addAll(Cart cart, List<AddItemRequest> items) {
        CartDto last = view(cart);
        for (var item : items) last = add(cart, item);
        return last;
    }

    public CartDto update(Cart cart, Long itemId, int quantity) {
        var item = find(cart, itemId);
        if (quantity > item.getVariant().getStock()) {
            throw ApiException.badRequest("Only " + item.getVariant().getStock() + " left in stock");
        }
        item.setQuantity(quantity);
        cart.setUpdatedAt(Instant.now());
        return view(cart);
    }

    public CartDto remove(Cart cart, Long itemId) {
        cart.getItems().remove(find(cart, itemId));
        cart.setUpdatedAt(Instant.now());
        return view(cart);
    }

    public CartDto clear(Cart cart) {
        cart.getItems().clear();
        cart.setUpdatedAt(Instant.now());
        return view(cart);
    }

    /** Moves a guest cart's items into the user's cart after sign-in. */
    public CartDto merge(Long userId, UUID guestCartId) {
        var userCart = resolve(Optional.of(userId), null);
        carts.findById(guestCartId).filter(c -> c.getUserId() == null).ifPresent(guest -> {
            for (var gi : List.copyOf(guest.getItems())) {
                var v = gi.getVariant();
                var target = userCart.getItems().stream().filter(i -> i.getVariant().getId().equals(v.getId())).findFirst();
                if (target.isPresent()) {
                    target.get().setQuantity(Math.min(Math.max(target.get().getQuantity(), gi.getQuantity()), Math.max(v.getStock(), 1)));
                } else {
                    var ci = new CartItem();
                    ci.setCart(userCart);
                    ci.setVariant(v);
                    ci.setQuantity(Math.min(gi.getQuantity(), Math.max(v.getStock(), 1)));
                    userCart.getItems().add(ci);
                }
            }
            carts.delete(guest);
        });
        userCart.setUpdatedAt(Instant.now());
        return view(carts.save(userCart));
    }

    private static CartItem find(Cart cart, Long itemId) {
        return cart.getItems().stream().filter(i -> i.getId().equals(itemId)).findFirst()
                .orElseThrow(() -> ApiException.notFound("Cart item"));
    }
}
