package dev.haatly.review;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    @EntityGraph(attributePaths = "user")
    Page<Review> findByProductIdOrderByCreatedAtDesc(Long productId, Pageable pageable);

    @EntityGraph(attributePaths = "user")
    List<Review> findTop40ByProductIdOrderByCreatedAtDesc(Long productId);

    boolean existsByProductIdAndUserId(Long productId, Long userId);

    @Query("select r.rating, count(r) from Review r where r.productId = :productId group by r.rating")
    List<Object[]> histogram(Long productId);

    @Query("select coalesce(avg(r.rating), 0), count(r) from Review r where r.productId = :productId")
    List<Object[]> stats(Long productId);
}
