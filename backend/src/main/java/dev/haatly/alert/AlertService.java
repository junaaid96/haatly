package dev.haatly.alert;

import dev.haatly.alert.dto.AlertDtos.*;
import dev.haatly.catalog.CatalogMapper;
import dev.haatly.catalog.Product;
import dev.haatly.catalog.ProductRepository;
import dev.haatly.common.ApiException;
import dev.haatly.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Price-drop and back-in-stock watches that turn into notifications when triggered. */
@Service
@Transactional
public class AlertService {
    private final ProductAlertRepository alerts;
    private final ProductRepository products;
    private final NotificationService notifications;
    private final CatalogMapper mapper;

    public AlertService(ProductAlertRepository alerts, ProductRepository products, NotificationService notifications,
                        CatalogMapper mapper) {
        this.alerts = alerts;
        this.products = products;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<AlertDto> list(Long userId) {
        return alerts.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::dto).toList();
    }

    public AlertDto upsert(Long userId, AlertRequest req) {
        var product = products.findById(req.productId()).orElseThrow(() -> ApiException.notFound("Product"));
        var alert = alerts.findByUserIdAndProductIdAndType(userId, req.productId(), req.type()).orElseGet(() -> {
            var a = new ProductAlert();
            a.setUserId(userId);
            a.setProduct(product);
            a.setType(req.type());
            return a;
        });
        alert.setTargetPrice(req.type() == AlertType.PRICE_DROP ? req.targetPrice() : null);
        alert.setActive(true);
        alert.setTriggeredAt(null);
        return dto(alerts.save(alert));
    }

    public void delete(Long userId, Long id) {
        var a = alerts.findById(id).filter(x -> x.getUserId().equals(userId)).orElseThrow(() -> ApiException.notFound("Alert"));
        alerts.delete(a);
    }

    public void onPriceChanged(Product p, BigDecimal oldPrice, BigDecimal newPrice) {
        if (oldPrice == null || newPrice.compareTo(oldPrice) >= 0) return;
        for (var a : alerts.findByProductIdAndTypeAndActiveTrue(p.getId(), AlertType.PRICE_DROP)) {
            if (a.getTargetPrice() != null && newPrice.compareTo(a.getTargetPrice()) > 0) continue;
            a.setActive(false);
            a.setTriggeredAt(Instant.now());
            notifications.notify(a.getUserId(), "PRICE_DROP", "Price drop: " + p.getName(),
                    "Now $" + newPrice + " (was $" + oldPrice + "). Grab it before it's gone!", "/products/" + p.getSlug());
        }
    }

    public void onRestocked(Product p) {
        for (var a : alerts.findByProductIdAndTypeAndActiveTrue(p.getId(), AlertType.BACK_IN_STOCK)) {
            a.setActive(false);
            a.setTriggeredAt(Instant.now());
            notifications.notify(a.getUserId(), "BACK_IN_STOCK", p.getName() + " is back in stock",
                    "Good news — it's available again. Stock is limited.", "/products/" + p.getSlug());
        }
    }

    private AlertDto dto(ProductAlert a) {
        return new AlertDto(a.getId(), a.getType(), a.getTargetPrice(), a.isActive(), a.getCreatedAt(), a.getTriggeredAt(),
                mapper.summary(a.getProduct()));
    }
}
