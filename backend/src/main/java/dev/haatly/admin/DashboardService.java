package dev.haatly.admin;

import dev.haatly.admin.dto.DashboardDtos.*;
import dev.haatly.cart.CartRepository;
import dev.haatly.catalog.ProductRepository;
import dev.haatly.order.OrderRepository;
import dev.haatly.order.OrderService;
import dev.haatly.user.Role;
import dev.haatly.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    private final OrderRepository orders;
    private final UserRepository users;
    private final ProductRepository products;
    private final CartRepository carts;
    private final OrderService orderService;

    public DashboardService(OrderRepository orders, UserRepository users, ProductRepository products, CartRepository carts,
                            OrderService orderService) {
        this.orders = orders;
        this.users = users;
        this.products = products;
        this.carts = carts;
        this.orderService = orderService;
    }

    public Dashboard dashboard() {
        var now = Instant.now();
        var from30 = now.minus(30, ChronoUnit.DAYS);
        var from60 = now.minus(60, ChronoUnit.DAYS);
        var revenue30 = orders.revenueSince(from30);
        var revenuePrev = orders.revenueSince(from60).subtract(revenue30);
        var orders30 = orders.countSince(from30);
        var change = revenuePrev.signum() == 0 ? BigDecimal.ZERO
                : revenue30.subtract(revenuePrev).multiply(BigDecimal.valueOf(100)).divide(revenuePrev, 1, RoundingMode.HALF_UP);

        var byStatus = new ArrayList<NamedValue>();
        long pending = 0;
        for (var row : orders.countByStatus()) {
            var name = String.valueOf(row[0]);
            var count = ((Number) row[1]).longValue();
            if (name.equals("PAID") || name.equals("PROCESSING") || name.equals("PENDING")) pending += count;
            byStatus.add(new NamedValue(name, BigDecimal.valueOf(count)));
        }

        var dailyMap = new LinkedHashMap<String, DailySales>();
        var today = LocalDate.now(ZoneOffset.UTC);
        for (int i = 29; i >= 0; i--) {
            var d = today.minusDays(i).toString();
            dailyMap.put(d, new DailySales(d, BigDecimal.ZERO, 0));
        }
        for (var row : orders.dailySales(from30)) {
            var d = String.valueOf(row[0]);
            if (dailyMap.containsKey(d)) {
                dailyMap.put(d, new DailySales(d, new BigDecimal(row[1].toString()), ((Number) row[2]).longValue()));
            }
        }

        var lowStockIds = products.lowStockProductIds(5);
        var lowStock = products.findByIdIn(lowStockIds).stream()
                .map(p -> new LowStock(p.getId(), p.getName(), p.getSlug(), p.totalStock()))
                .sorted(Comparator.comparingInt(LowStock::stock)).toList();

        var abandoned = carts.findAbandoned(now.minus(1, ChronoUnit.HOURS));
        var abandonedList = abandoned.stream().map(c -> {
            var value = c.getItems().stream().map(i -> i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            var who = c.getUserId() == null ? "Guest" : users.findById(c.getUserId()).map(u -> u.getEmail()).orElse("Customer");
            return new AbandonedCart(c.getId(), who, c.getItems().stream().mapToInt(i -> i.getQuantity()).sum(), value, c.getUpdatedAt());
        }).toList();
        var abandonedValue = abandonedList.stream().map(AbandonedCart::value).reduce(BigDecimal.ZERO, BigDecimal::add);

        var kpis = new Kpis(revenue30, orders30,
                orders30 == 0 ? BigDecimal.ZERO : revenue30.divide(BigDecimal.valueOf(orders30), 2, RoundingMode.HALF_UP),
                users.countByRole(Role.CUSTOMER), products.count(), pending, lowStock.size(), change);

        return new Dashboard(kpis, List.copyOf(dailyMap.values()), byStatus,
                orders.revenueByCategory().stream().map(r -> new NamedValue(String.valueOf(r[0]), new BigDecimal(r[1].toString()))).toList(),
                orders.topProducts().stream().map(r -> new TopProduct(((Number) r[0]).longValue(), String.valueOf(r[1]),
                        ((Number) r[2]).longValue(), new BigDecimal(r[3].toString()))).toList(),
                lowStock,
                new AbandonedCarts(abandonedList.size(), abandonedValue, abandonedList.stream().limit(6).toList()),
                orderService.adminList(null, null, 0, 6).content());
    }
}
