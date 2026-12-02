package dev.haatly.cart;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<Cart, UUID> {
    Optional<Cart> findByUserId(Long userId);

    @Query("select c from Cart c where c.updatedAt < :before and size(c.items) > 0 order by c.updatedAt desc")
    List<Cart> findAbandoned(Instant before);
}
