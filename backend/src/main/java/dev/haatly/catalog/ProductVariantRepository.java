package dev.haatly.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    boolean existsBySku(String sku);

    @Query(value = """
            select v from ProductVariant v join fetch v.product p
            where p.active = true
              and (:q = '' or lower(p.name) like concat('%', :q, '%') or lower(v.sku) like concat('%', :q, '%'))
              and (:lowOnly = false or v.stock <= :lowThreshold)
            """,
            countQuery = """
            select count(v) from ProductVariant v join v.product p
            where p.active = true
              and (:q = '' or lower(p.name) like concat('%', :q, '%') or lower(v.sku) like concat('%', :q, '%'))
              and (:lowOnly = false or v.stock <= :lowThreshold)
            """)
    Page<ProductVariant> inventory(@Param("q") String q, @Param("lowOnly") boolean lowOnly,
                                   @Param("lowThreshold") int lowThreshold, Pageable pageable);
}
