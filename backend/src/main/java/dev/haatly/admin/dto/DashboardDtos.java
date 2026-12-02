package dev.haatly.admin.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class DashboardDtos {
    private DashboardDtos() {
    }

    public record Kpis(BigDecimal revenue30d, long orders30d, BigDecimal avgOrderValue, long customers, long products,
                       long pendingOrders, int lowStock, BigDecimal revenueChangePct) {
    }

    public record DailySales(String day, BigDecimal revenue, long orders) {
    }

    public record NamedValue(String name, BigDecimal value) {
    }

    public record TopProduct(Long productId, String name, long units, BigDecimal revenue) {
    }

    public record LowStock(Long productId, String name, String slug, int stock) {
    }

    public record AbandonedCart(UUID cartId, String customer, int items, BigDecimal value, Instant lastActivity) {
    }

    public record AbandonedCarts(long count, BigDecimal value, List<AbandonedCart> recent) {
    }

    public record Dashboard(Kpis kpis, List<DailySales> sales, List<NamedValue> ordersByStatus,
                            List<NamedValue> revenueByCategory, List<TopProduct> topProducts,
                            List<LowStock> lowStock, AbandonedCarts abandonedCarts,
                            List<dev.haatly.order.dto.OrderDtos.OrderSummary> recentOrders) {
    }
}
