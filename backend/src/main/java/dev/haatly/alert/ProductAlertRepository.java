package dev.haatly.alert;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductAlertRepository extends JpaRepository<ProductAlert, Long> {
    @EntityGraph(attributePaths = "product")
    List<ProductAlert> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ProductAlert> findByProductIdAndTypeAndActiveTrue(Long productId, AlertType type);

    Optional<ProductAlert> findByUserIdAndProductIdAndType(Long userId, Long productId, AlertType type);
}
