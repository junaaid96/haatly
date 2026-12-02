package dev.haatly.wishlist;

import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@Tag(name = "Wishlist")
public class WishlistController {
    private final WishlistService wishlist;

    public WishlistController(WishlistService wishlist) {
        this.wishlist = wishlist;
    }

    @GetMapping
    List<ProductSummary> wishlist(Authentication a) {
        return wishlist.list(CurrentUser.require(a));
    }

    @GetMapping("/ids")
    List<Long> wishlistIds(Authentication a) {
        return wishlist.ids(CurrentUser.require(a));
    }

    @PutMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addToWishlist(Authentication a, @PathVariable Long productId) {
        wishlist.add(CurrentUser.require(a), productId);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeFromWishlist(Authentication a, @PathVariable Long productId) {
        wishlist.remove(CurrentUser.require(a), productId);
    }
}
