package dev.haatly.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"user"})
    Optional<Order> findByOrderNumber(String orderNumber);

    boolean existsByUserIdAndItemsProductIdAndStatusIn(Long userId, Long productId, java.util.Collection<OrderStatus> statuses);

    @Query("""
            select o from Order o join fetch o.user
            where (:status is null or o.status = :status)
              and (:q is null or lower(o.orderNumber) like lower(concat('%', cast(:q as string), '%'))
                   or lower(o.user.email) like lower(concat('%', cast(:q as string), '%')))
            """)
    Page<Order> adminSearch(OrderStatus status, String q, Pageable pageable);

    @Query("select coalesce(sum(o.total), 0) from Order o where o.status not in ('CANCELLED','REFUNDED','PENDING') and o.createdAt >= :from")
    BigDecimal revenueSince(Instant from);

    @Query("select count(o) from Order o where o.createdAt >= :from")
    long countSince(Instant from);

    @Query("select o.status, count(o) from Order o group by o.status")
    List<Object[]> countByStatus();

    @Query(value = """
            select to_char(date_trunc('day', created_at at time zone 'UTC'), 'YYYY-MM-DD') as day,
                   coalesce(sum(total), 0) as revenue, count(*) as orders
            from orders where created_at >= :from and status not in ('CANCELLED','REFUNDED','PENDING')
            group by 1 order by 1
            """, nativeQuery = true)
    List<Object[]> dailySales(Instant from);

    @Query(value = """
            select oi.product_id, oi.product_name, sum(oi.quantity) as units, sum(oi.line_total) as revenue
            from order_items oi join orders o on o.id = oi.order_id
            where o.status not in ('CANCELLED','REFUNDED','PENDING')
            group by oi.product_id, oi.product_name order by revenue desc limit 5
            """, nativeQuery = true)
    List<Object[]> topProducts();

    @Query(value = """
            select c.name, coalesce(sum(oi.line_total), 0) from order_items oi
            join orders o on o.id = oi.order_id join products p on p.id = oi.product_id join categories c on c.id = p.category_id
            where o.status not in ('CANCELLED','REFUNDED','PENDING') group by c.name order by 2 desc
            """, nativeQuery = true)
    List<Object[]> revenueByCategory();

    long countByUserId(Long userId);
}
