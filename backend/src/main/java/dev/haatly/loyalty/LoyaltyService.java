package dev.haatly.loyalty;

import dev.haatly.loyalty.dto.LoyaltyDtos.*;
import dev.haatly.user.User;
import dev.haatly.user.UserRepository;
import dev.haatly.user.UserRegisteredEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@Transactional
public class LoyaltyService {
    private final LoyaltyTransactionRepository txs;
    private final UserRepository users;

    public LoyaltyService(LoyaltyTransactionRepository txs, UserRepository users) {
        this.txs = txs;
        this.users = users;
    }

    public static final int WELCOME_BONUS = 100;

    @EventListener
    public void onUserRegistered(UserRegisteredEvent event) {
        users.findById(event.userId()).ifPresent(u -> record(u, WELCOME_BONUS, "Welcome bonus", null));
    }

    public void record(User user, int points, String reason, Long orderId) {
        if (points == 0) return;
        user.setLoyaltyPoints(Math.max(0, user.getLoyaltyPoints() + points));
        var tx = new LoyaltyTransaction();
        tx.setUserId(user.getId());
        tx.setPoints(points);
        tx.setReason(reason);
        tx.setOrderId(orderId);
        txs.save(tx);
    }

    @Transactional(readOnly = true)
    public LoyaltyDto summary(Long userId) {
        var user = users.findById(userId).orElseThrow();
        var history = txs.findTop50ByUserIdOrderByCreatedAtDesc(userId);
        var lifetime = txs.lifetimeEarned(userId);
        String tier;
        int next;
        if (lifetime >= 2000) {
            tier = "Gold";
            next = 0;
        } else if (lifetime >= 500) {
            tier = "Silver";
            next = 2000;
        } else {
            tier = "Bronze";
            next = 500;
        }
        return new LoyaltyDto(user.getLoyaltyPoints(), tier, lifetime, next,
                BigDecimal.valueOf(user.getLoyaltyPoints()).divide(BigDecimal.valueOf(100), 2, RoundingMode.DOWN),
                history.stream().map(t -> new LoyaltyTxDto(t.getPoints(), t.getReason(), t.getCreatedAt())).toList());
    }
}
