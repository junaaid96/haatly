package dev.haatly.wishlist;

import dev.haatly.catalog.CatalogMapper;
import dev.haatly.catalog.ProductRepository;
import dev.haatly.catalog.dto.CatalogDtos.*;
import dev.haatly.common.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class WishlistService {
    private final WishlistRepository wishlist;
    private final ProductRepository products;
    private final CatalogMapper mapper;

    public WishlistService(WishlistRepository wishlist, ProductRepository products, CatalogMapper mapper) {
        this.wishlist = wishlist;
        this.products = products;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> list(Long userId) {
        return wishlist.findByUserIdOrderByCreatedAtDesc(userId).stream().map(w -> mapper.summary(w.getProduct())).toList();
    }

    @Transactional(readOnly = true)
    public List<Long> ids(Long userId) {
        return wishlist.findByUserIdOrderByCreatedAtDesc(userId).stream().map(w -> w.getProduct().getId()).toList();
    }

    public void add(Long userId, Long productId) {
        if (wishlist.findByUserIdAndProductId(userId, productId).isPresent()) return;
        var w = new WishlistItem();
        w.setUserId(userId);
        w.setProduct(products.findById(productId).orElseThrow(() -> ApiException.notFound("Product")));
        wishlist.save(w);
    }

    public void remove(Long userId, Long productId) {
        wishlist.findByUserIdAndProductId(userId, productId).ifPresent(wishlist::delete);
    }
}
