package dev.haatly.catalog;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    @EntityGraph(attributePaths = {"category", "brand"})
    Optional<Product> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findByIdIn(Collection<Long> ids);

    List<Product> findTop8ByCategoryIdAndIdNotAndActiveTrueOrderBySoldCountDesc(Long categoryId, Long id);

    @Query("select min(p.basePrice) from Product p where p.active = true")
    BigDecimal minPrice();

    @Query("select max(p.basePrice) from Product p where p.active = true")
    BigDecimal maxPrice();

    /** Products most frequently purchased in the same orders as the given product. */
    @Query(value = """
            select oi2.product_id from order_items oi1
            join order_items oi2 on oi1.order_id = oi2.order_id and oi2.product_id <> oi1.product_id
            join products p on p.id = oi2.product_id and p.active
            where oi1.product_id = :productId
            group by oi2.product_id order by count(*) desc limit :limit
            """, nativeQuery = true)
    List<Long> frequentlyBoughtWith(Long productId, int limit);

    @Query(value = """
            select v.product_id from product_variants v group by v.product_id
            having sum(v.stock) <= :threshold order by sum(v.stock) asc limit 10
            """, nativeQuery = true)
    List<Long> lowStockProductIds(int threshold);
}
