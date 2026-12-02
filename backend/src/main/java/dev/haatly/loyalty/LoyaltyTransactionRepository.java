package dev.haatly.loyalty;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LoyaltyTransactionRepository extends JpaRepository<LoyaltyTransaction, Long> {
    List<LoyaltyTransaction> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("select coalesce(sum(t.points), 0) from LoyaltyTransaction t where t.userId = :userId and t.points > 0")
    int lifetimeEarned(@Param("userId") Long userId);
}
