package dev.haatly.seed;

import dev.haatly.alert.AlertType;
import dev.haatly.alert.ProductAlert;
import dev.haatly.alert.ProductAlertRepository;
import dev.haatly.cart.Cart;
import dev.haatly.cart.CartItem;
import dev.haatly.cart.CartRepository;
import dev.haatly.catalog.Brand;
import dev.haatly.catalog.BrandRepository;
import dev.haatly.catalog.Category;
import dev.haatly.catalog.CategoryRepository;
import dev.haatly.catalog.PriceHistory;
import dev.haatly.catalog.PriceHistoryRepository;
import dev.haatly.catalog.Product;
import dev.haatly.catalog.ProductImage;
import dev.haatly.catalog.ProductRepository;
import dev.haatly.catalog.ProductVariant;
import dev.haatly.common.Slugs;
import dev.haatly.config.AppProperties;
import dev.haatly.coupon.Coupon;
import dev.haatly.coupon.CouponRepository;
import dev.haatly.coupon.CouponType;
import dev.haatly.loyalty.LoyaltyTransaction;
import dev.haatly.loyalty.LoyaltyTransactionRepository;
import dev.haatly.media.MediaService;
import dev.haatly.media.ProductArt;
import dev.haatly.notification.Notification;
import dev.haatly.notification.NotificationRepository;
import dev.haatly.order.Order;
import dev.haatly.order.OrderEvent;
import dev.haatly.order.OrderItem;
import dev.haatly.order.OrderRepository;
import dev.haatly.order.OrderStatus;
import dev.haatly.order.PaymentMethod;
import dev.haatly.order.PaymentStatus;
import dev.haatly.order.ShippingMethod;
import dev.haatly.review.Review;
import dev.haatly.review.ReviewRepository;
import dev.haatly.user.Address;
import dev.haatly.user.AddressRepository;
import dev.haatly.user.Role;
import dev.haatly.user.User;
import dev.haatly.user.UserRepository;
import dev.haatly.wishlist.WishlistItem;
import dev.haatly.wishlist.WishlistRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

/** Seeds a realistic demo store (catalog, customers, orders, reviews, coupons) on first start. */
@Component
public class DemoDataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
    public static final String ADMIN_EMAIL = "admin@haatly.dev";
    public static final String ADMIN_PASSWORD = "Admin@12345";
    public static final String CUSTOMER_EMAIL = "customer@haatly.dev";
    public static final String CUSTOMER_PASSWORD = "Customer@123";

    private static final String[][] CUSTOMERS = {
            {"Omar Faruk", "omar@example.com"}, {"Nadia Islam", "nadia@example.com"}, {"Liam Carter", "liam@example.com"},
            {"Sofia Rossi", "sofia@example.com"}, {"Arjun Mehta", "arjun@example.com"}, {"Emma Schmidt", "emma@example.com"},
            {"Yusuf Rahman", "yusuf@example.com"}, {"Chloe Martin", "chloe@example.com"}, {"Kenji Sato", "kenji@example.com"},
            {"Fatima Noor", "fatima@example.com"}};

    private static final List<List<String>> BASKETS = List.of(
            List.of("nordlys-standing-desk", "nordlys-ergonomic-chair", "nordlys-arc-led-desk-lamp"),
            List.of("lumen-27-4k-usb-c-monitor", "kestrel-low-profile-mechanical-keyboard", "kestrel-silent-wireless-mouse"),
            List.of("brewcraft-burr-coffee-grinder", "brewcraft-gooseneck-kettle", "brewcraft-pour-over-set"),
            List.of("pulse-grip-yoga-mat", "pulse-resistance-bands-set", "terra-trail-insulated-bottle-750-ml"),
            List.of("velora-gentle-foam-cleanser", "velora-vitamin-c-glow-serum", "velora-hydra-moisturizer"),
            List.of("pulse-wireless-controller", "pulse-gaming-headset-7-1", "pulse-rgb-gaming-mouse"),
            List.of("terra-trail-28l-daypack", "terra-trail-insulated-bottle-750-ml", "pulse-20k-power-bank"),
            List.of("aurum-wave-anc-headphones", "pulse-20k-power-bank"),
            List.of("inkwell-dot-grid-notebook", "inkwell-2027-weekly-planner", "designing-calm-systems-hardcover"),
            List.of("terra-trail-running-shoes", "kestrel-smartwatch-s2"),
            List.of("loom-co-everyday-hoodie", "loom-co-organic-cotton-tee"));

    private static final String[][] GOOD = {
            {"Exactly what I wanted", "Build quality is excellent and it arrived quickly. Using it every day and still impressed."},
            {"Great value", "Feels far more premium than the price suggests. Would happily buy again."},
            {"Love it", "Looks beautiful on my desk and works perfectly. Packaging was lovely too."},
            {"Solid upgrade", "Replaced an older one and the difference is obvious. Setup took two minutes."},
            {"Highly recommend", "Comfortable, well designed and the details are thoughtful. Five stars."}};
    private static final String[][] OK = {
            {"Good, not perfect", "Does the job well, though the instructions could be clearer. Happy overall."},
            {"Decent for the price", "Works as described. Slightly smaller than I expected from the photos."}};
    private static final String[][] BAD = {
            {"Shipping was slow", "Product is fine but delivery took longer than promised and the box was dented."},
            {"Not for me", "Quality is okay but it didn't suit my needs. Returns were easy at least."}};

    private final AppProperties props;
    private final UserRepository users;
    private final CategoryRepository categories;
    private final BrandRepository brands;
    private final ProductRepository products;
    private final PriceHistoryRepository priceHistory;
    private final OrderRepository orders;
    private final ReviewRepository reviews;
    private final CouponRepository coupons;
    private final AddressRepository addresses;
    private final WishlistRepository wishlist;
    private final ProductAlertRepository alerts;
    private final NotificationRepository notifications;
    private final LoyaltyTransactionRepository loyalty;
    private final CartRepository carts;
    private final MediaService media;
    private final PasswordEncoder encoder;
    private final Random random = new Random(42);

    public DemoDataSeeder(AppProperties props, UserRepository users, CategoryRepository categories, BrandRepository brands,
                          ProductRepository products, PriceHistoryRepository priceHistory, OrderRepository orders,
                          ReviewRepository reviews, CouponRepository coupons, AddressRepository addresses,
                          WishlistRepository wishlist, ProductAlertRepository alerts, NotificationRepository notifications,
                          LoyaltyTransactionRepository loyalty, CartRepository carts, MediaService media,
                          PasswordEncoder encoder) {
        this.props = props;
        this.users = users;
        this.categories = categories;
        this.brands = brands;
        this.products = products;
        this.priceHistory = priceHistory;
        this.orders = orders;
        this.reviews = reviews;
        this.coupons = coupons;
        this.addresses = addresses;
        this.wishlist = wishlist;
        this.alerts = alerts;
        this.notifications = notifications;
        this.loyalty = loyalty;
        this.carts = carts;
        this.media = media;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!props.seed().enabled() || users.count() > 0) return;
        log.info("Seeding Haatly demo data…");
        var now = Instant.now();

        var catBySlug = new HashMap<String, Category>();
        var accents = new HashMap<String, String[]>();
        int order = 0;
        for (var c : CatalogSeedData.CATEGORIES) {
            var cat = new Category();
            cat.setName(c.name());
            cat.setSlug(Slugs.slugify(c.name()));
            cat.setDescription(c.description());
            cat.setIcon(c.icon());
            cat.setAccent(c.accent());
            cat.setSortOrder(order++);
            categories.save(cat);
            catBySlug.put(c.name(), cat);
            accents.put(c.name(), new String[]{c.accent(), c.accent2()});
        }
        var brandByName = new HashMap<String, Brand>();
        for (var b : CatalogSeedData.BRANDS) {
            var brand = new Brand();
            brand.setName(b[0]);
            brand.setSlug(Slugs.slugify(b[0]));
            brand.setDescription(b[1]);
            brandByName.put(b[0], brands.save(brand));
        }

        var productBySlug = new LinkedHashMap<String, Product>();
        int idx = 0;
        for (var s : CatalogSeedData.PRODUCTS) {
            var p = new Product();
            p.setName(s.name());
            p.setSlug(Slugs.slugify(s.name()));
            p.setShortDescription(s.shortDescription());
            p.setDescription(longDescription(s));
            p.setCategory(catBySlug.get(s.category()));
            p.setBrand(brandByName.get(s.brand()));
            p.setBasePrice(money(s.price()));
            p.setCompareAtPrice(s.compareAt() == null ? null : money(s.compareAt()));
            p.setFeatured(s.featured());
            p.setTags(s.tags());
            p.setSeoTitle(s.name() + " | Haatly");
            p.setSeoDescription(s.shortDescription());
            p.setCreatedAt(now.minus(70 - idx, ChronoUnit.DAYS));
            var accent = accents.get(s.category());
            for (int i = 0; i < 2; i++) {
                var img = new ProductImage();
                img.setUrl(media.writeText("products/" + p.getSlug() + "-" + (i + 1) + ".svg", ProductArt.svg(s.emoji(), accent[0], accent[1], i)));
                img.setAlt(s.name());
                img.setSortOrder(i);
                p.addImage(img);
            }
            int vi = 1;
            for (var v : s.variants()) {
                var variant = new ProductVariant();
                variant.setSku(sku(s.name(), vi++));
                variant.setName(v.name());
                variant.setColor(v.color());
                variant.setSize(v.size());
                variant.setPrice(money(s.price() + v.priceDelta()));
                variant.setStock(v.stock());
                p.addVariant(variant);
            }
            products.save(p);
            seedPriceHistory(p, now);
            productBySlug.put(p.getSlug(), p);
            idx++;
        }

        var admin = user("Haatly Admin", ADMIN_EMAIL, ADMIN_PASSWORD, Role.ADMIN, now.minus(120, ChronoUnit.DAYS));
        var demo = user("Ayesha Karim", CUSTOMER_EMAIL, CUSTOMER_PASSWORD, Role.CUSTOMER, now.minus(90, ChronoUnit.DAYS));
        demo.setPhone("+1 415 555 0142");
        var customers = new ArrayList<User>();
        customers.add(demo);
        for (var c : CUSTOMERS) {
            customers.add(user(c[0], c[1], CUSTOMER_PASSWORD, Role.CUSTOMER, now.minus(30 + random.nextInt(80), ChronoUnit.DAYS)));
        }
        log.debug("Admin user id {}", admin.getId());

        address(demo, "Home", "742 Evergreen Terrace", "Apt 5B", "San Francisco", "CA", "94110", true);
        address(demo, "Work", "500 Howard Street", "Floor 3", "San Francisco", "CA", "94105", false);
        for (var c : customers.subList(1, customers.size())) {
            address(c, "Home", (100 + random.nextInt(900)) + " Market Street", null, "Seattle", "WA", "98101", true);
        }

        coupon("WELCOME10", "10% off your first order", CouponType.PERCENT, 10, 0, null, null);
        coupon("SAVE20", "$20 off orders over $150", CouponType.FIXED, 20, 150, null, null);
        coupon("HAATLY15", "15% off orders over $100", CouponType.PERCENT, 15, 100, 500, now.plus(60, ChronoUnit.DAYS));
        coupon("SUMMER25", "Summer sale (expired)", CouponType.PERCENT, 25, 0, null, now.minus(30, ChronoUnit.DAYS)).setActive(false);

        seedOrders(customers, demo, productBySlug, now);
        seedReviews(customers, productBySlug, now);
        seedEngagement(demo, customers, productBySlug, now);
        log.info("Seeded {} products, {} customers and {} orders. Demo logins: {} / {} and {} / {}",
                productBySlug.size(), customers.size(), orders.count(), CUSTOMER_EMAIL, CUSTOMER_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD);
    }

    private void seedPriceHistory(Product p, Instant now) {
        var price = p.getBasePrice();
        if (p.getCompareAtPrice() != null) {
            var high = p.getCompareAtPrice();
            var mid = high.add(price).divide(BigDecimal.valueOf(2), 0, RoundingMode.HALF_UP).subtract(new BigDecimal("0.01"));
            priceHistory.save(PriceHistory.of(p.getId(), high, now.minus(85, ChronoUnit.DAYS)));
            priceHistory.save(PriceHistory.of(p.getId(), mid, now.minus(45, ChronoUnit.DAYS)));
            priceHistory.save(PriceHistory.of(p.getId(), high, now.minus(28, ChronoUnit.DAYS)));
            priceHistory.save(PriceHistory.of(p.getId(), price, now.minus(9, ChronoUnit.DAYS)));
        } else {
            var bump = price.multiply(new BigDecimal("1.08")).setScale(0, RoundingMode.HALF_UP).subtract(new BigDecimal("0.01"));
            priceHistory.save(PriceHistory.of(p.getId(), bump, now.minus(80, ChronoUnit.DAYS)));
            priceHistory.save(PriceHistory.of(p.getId(), price, now.minus(35 - random.nextInt(20), ChronoUnit.DAYS)));
        }
    }

    private void seedOrders(List<User> customers, User demo, Map<String, Product> bySlug, Instant now) {
        var all = new ArrayList<>(bySlug.values());
        for (int i = 0; i < 48; i++) {
            var user = i % 6 == 0 ? demo : customers.get(1 + random.nextInt(customers.size() - 1));
            var daysAgo = i == 0 ? 2 : i == 6 ? 4 : random.nextInt(44);
            var created = now.minus(daysAgo, ChronoUnit.DAYS).minus(random.nextInt(600), ChronoUnit.MINUTES);
            var basket = new ArrayList<Product>();
            BASKETS.get(random.nextInt(BASKETS.size())).stream().map(bySlug::get).filter(Objects::nonNull)
                    .filter(p -> random.nextDouble() < 0.8).forEach(basket::add);
            if (basket.isEmpty()) basket.add(all.get(random.nextInt(all.size())));

            var o = new Order();
            o.setUser(user);
            o.setOrderNumber("HT-" + java.time.LocalDate.ofInstant(created, java.time.ZoneOffset.UTC)
                    .format(java.time.format.DateTimeFormatter.ofPattern("yyMMdd")) + "-" + code(5));
            var subtotal = BigDecimal.ZERO;
            for (var p : basket) {
                var v = p.getVariants().getFirst();
                int qty = 1 + (random.nextDouble() < 0.2 ? 1 : 0);
                var item = new OrderItem();
                item.setProductId(p.getId());
                item.setVariantId(v.getId());
                item.setProductName(p.getName());
                item.setProductSlug(p.getSlug());
                item.setVariantName(v.getName());
                item.setSku(v.getSku());
                item.setImageUrl(p.primaryImage());
                item.setUnitPrice(v.getPrice());
                item.setQuantity(qty);
                item.setLineTotal(v.getPrice().multiply(BigDecimal.valueOf(qty)));
                subtotal = subtotal.add(item.getLineTotal());
                o.addItem(item);
                p.setSoldCount(p.getSoldCount() + qty);
            }
            var shipping = subtotal.compareTo(new BigDecimal("75")) >= 0 ? BigDecimal.ZERO : new BigDecimal("5.99");
            var tax = subtotal.multiply(new BigDecimal("0.08")).setScale(2, RoundingMode.HALF_UP);
            o.setSubtotal(subtotal);
            o.setShipping(shipping);
            o.setTax(tax);
            o.setTotal(subtotal.add(shipping).add(tax));
            o.setPointsEarned(subtotal.intValue());
            o.setShippingMethod(ShippingMethod.STANDARD);
            var addr = addresses.findByUserIdOrderByDefaultAddressDescIdAsc(user.getId()).getFirst();
            o.setShipFullName(addr.getFullName());
            o.setShipPhone(addr.getPhone());
            o.setShipLine1(addr.getLine1());
            o.setShipLine2(addr.getLine2());
            o.setShipCity(addr.getCity());
            o.setShipState(addr.getState());
            o.setShipPostalCode(addr.getPostalCode());
            o.setShipCountry(addr.getCountry());
            o.setPaymentMethod(PaymentMethod.CARD);
            o.setPaymentStatus(PaymentStatus.PAID);
            o.setCardLast4("4242");
            o.setPaymentRef("pay_seed" + code(10).toLowerCase());
            o.setCreatedAt(created);

            var timeline = new ArrayList<OrderStatus>(List.of(OrderStatus.PENDING, OrderStatus.PAID));
            if (daysAgo >= 1) timeline.add(OrderStatus.PROCESSING);
            if (daysAgo >= 3) timeline.add(OrderStatus.SHIPPED);
            if (daysAgo >= 4) timeline.add(OrderStatus.OUT_FOR_DELIVERY);
            if (daysAgo >= 5) timeline.add(OrderStatus.DELIVERED);
            boolean cancelled = daysAgo > 5 && random.nextDouble() < 0.08;
            if (cancelled) {
                timeline = new ArrayList<>(List.of(OrderStatus.PENDING, OrderStatus.PAID, OrderStatus.CANCELLED));
                o.setPaymentStatus(PaymentStatus.REFUNDED);
            }
            int step = 0;
            for (var status : timeline) {
                var e = new OrderEvent();
                e.setOrder(o);
                e.setStatus(status);
                e.setNote(note(status));
                e.setCreatedAt(created.plus(step == 0 ? 0 : step * 20L - 18, ChronoUnit.HOURS));
                o.getEvents().add(e);
                step++;
            }
            o.setStatus(timeline.getLast());
            if (timeline.contains(OrderStatus.SHIPPED)) o.setTrackingNumber("HT" + (100000000 + random.nextInt(899999999)));
            orders.save(o);
            if (o.getStatus() == OrderStatus.DELIVERED) {
                user.setLoyaltyPoints(user.getLoyaltyPoints() + o.getPointsEarned());
                loyaltyTx(user, o.getPointsEarned(), "Earned on order " + o.getOrderNumber(), o.getId(), created.plus(4, ChronoUnit.DAYS));
            }
        }
    }

    private void seedReviews(List<User> customers, Map<String, Product> bySlug, Instant now) {
        for (var p : bySlug.values()) {
            int n = 2 + random.nextInt(6);
            var shuffled = new ArrayList<>(customers);
            Collections.shuffle(shuffled, random);
            int sum = 0;
            for (int i = 0; i < n && i < shuffled.size(); i++) {
                double r = random.nextDouble();
                int rating = r < 0.55 ? 5 : r < 0.82 ? 4 : r < 0.93 ? 3 : r < 0.97 ? 2 : 1;
                var pool = rating >= 4 ? GOOD : rating == 3 ? OK : BAD;
                var t = pool[random.nextInt(pool.length)];
                var review = new Review();
                review.setProductId(p.getId());
                review.setUser(shuffled.get(i));
                review.setRating(rating);
                review.setTitle(t[0]);
                review.setBody(t[1]);
                review.setVerified(random.nextDouble() < 0.8);
                review.setCreatedAt(now.minus(1 + random.nextInt(50), ChronoUnit.DAYS));
                reviews.save(review);
                sum += rating;
            }
            p.setRatingCount(n);
            p.setRatingAvg(BigDecimal.valueOf(sum).divide(BigDecimal.valueOf(n), 2, RoundingMode.HALF_UP));
        }
    }

    private void seedEngagement(User demo, List<User> customers, Map<String, Product> bySlug, Instant now) {
        for (var slug : List.of("aurum-wave-anc-headphones", "nordlys-standing-desk", "kestrel-smartwatch-s2", "brewcraft-espresso-machine-lite")) {
            var w = new WishlistItem();
            w.setUserId(demo.getId());
            w.setProduct(bySlug.get(slug));
            wishlist.save(w);
        }
        alert(demo, bySlug.get("brewcraft-espresso-machine-lite"), AlertType.BACK_IN_STOCK, null);
        alert(demo, bySlug.get("nordlys-standing-desk"), AlertType.PRICE_DROP, new BigDecimal("320.00"));
        alert(demo, bySlug.get("inkwell-fountain-pen"), AlertType.BACK_IN_STOCK, null);

        notification(demo, "WELCOME", "Welcome to Haatly!", "Use code WELCOME10 for 10% off. You earn 1 point for every $1 you spend.", "/products", now.minus(90, ChronoUnit.DAYS), true);
        notification(demo, "PRICE_DROP", "Price drop: Aurum Wave ANC Headphones", "Now $179.00 (was $229.00). Grab it before it's gone!", "/products/aurum-wave-anc-headphones", now.minus(9, ChronoUnit.DAYS), false);
        var demoOrders = orders.findByUserIdOrderByCreatedAtDesc(demo.getId(), org.springframework.data.domain.PageRequest.of(0, 1));
        demoOrders.forEach(o -> notification(demo, "ORDER_STATUS", "Order " + o.getOrderNumber() + ": " + o.getStatus().name().replace('_', ' ').toLowerCase(),
                "Track your parcel in real time from your orders page.", "/account/orders/" + o.getOrderNumber(), now.minus(1, ChronoUnit.DAYS), false));
        loyaltyTx(demo, 250, "Welcome bonus", null, now.minus(90, ChronoUnit.DAYS));
        demo.setLoyaltyPoints(demo.getLoyaltyPoints() + 250);

        // Abandoned carts for the admin analytics panel
        abandonedCart(null, List.of(bySlug.get("lumen-27-4k-usb-c-monitor"), bySlug.get("kestrel-silent-wireless-mouse")), now.minus(5, ChronoUnit.HOURS));
        abandonedCart(null, List.of(bySlug.get("terra-trail-2-person-tent")), now.minus(26, ChronoUnit.HOURS));
        abandonedCart(customers.get(1).getId(), List.of(bySlug.get("pulse-adjustable-dumbbells"), bySlug.get("pulse-grip-yoga-mat")), now.minus(3, ChronoUnit.HOURS));
    }

    private void abandonedCart(Long userId, List<Product> items, Instant at) {
        var cart = new Cart();
        cart.setUserId(userId);
        cart.setCreatedAt(at);
        cart.setUpdatedAt(at);
        for (var p : items) {
            var ci = new CartItem();
            ci.setCart(cart);
            ci.setVariant(p.getVariants().getFirst());
            ci.setQuantity(1);
            ci.setAddedAt(at);
            cart.getItems().add(ci);
        }
        carts.save(cart);
    }

    private User user(String name, String email, String password, Role role, Instant created) {
        var u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(password));
        u.setRole(role);
        u.setCreatedAt(created);
        return users.save(u);
    }

    private void address(User u, String label, String line1, String line2, String city, String state, String zip, boolean def) {
        var a = new Address();
        a.setUser(u);
        a.setLabel(label);
        a.setFullName(u.getFullName());
        a.setPhone(u.getPhone() == null ? "+1 206 555 0" + (100 + random.nextInt(899)) : u.getPhone());
        a.setLine1(line1);
        a.setLine2(line2);
        a.setCity(city);
        a.setState(state);
        a.setPostalCode(zip);
        a.setCountry("United States");
        a.setDefaultAddress(def);
        addresses.save(a);
    }

    private Coupon coupon(String code, String description, CouponType type, double value, double min, Integer maxUses, Instant expires) {
        var c = new Coupon();
        c.setCode(code);
        c.setDescription(description);
        c.setType(type);
        c.setValue(money(value));
        c.setMinOrder(money(min));
        c.setMaxUses(maxUses);
        c.setExpiresAt(expires);
        return coupons.save(c);
    }

    private void alert(User u, Product p, AlertType type, BigDecimal target) {
        var a = new ProductAlert();
        a.setUserId(u.getId());
        a.setProduct(p);
        a.setType(type);
        a.setTargetPrice(target);
        alerts.save(a);
    }

    private void notification(User u, String type, String title, String message, String link, Instant at, boolean read) {
        var n = new Notification();
        n.setUserId(u.getId());
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setLink(link);
        n.setRead(read);
        n.setCreatedAt(at);
        notifications.save(n);
    }

    private void loyaltyTx(User u, int points, String reason, Long orderId, Instant at) {
        var tx = new LoyaltyTransaction();
        tx.setUserId(u.getId());
        tx.setPoints(points);
        tx.setReason(reason);
        tx.setOrderId(orderId);
        tx.setCreatedAt(at);
        loyalty.save(tx);
    }

    private static String note(OrderStatus s) {
        return switch (s) {
            case PENDING -> "Order placed";
            case PAID -> "Payment captured with card ending 4242";
            case PROCESSING -> "Packing your order at our fulfilment centre";
            case SHIPPED -> "Handed to carrier";
            case OUT_FOR_DELIVERY -> "Out for delivery";
            case DELIVERED -> "Delivered — left at front door";
            case CANCELLED -> "Cancelled by customer; refund issued";
            case RETURN_REQUESTED -> "Return requested by customer";
            case REFUNDED -> "Refund issued";
        };
    }

    private static String longDescription(CatalogSeedData.ProductSeed s) {
        return s.shortDescription() + "\n\nDesigned by " + s.brand() + " for people who care about how things feel in daily use. "
                + "Every detail — from materials to packaging — is chosen to last, and it's backed by Haatly's 30-day returns "
                + "and a 2-year warranty.\n\nHighlights: " + s.tags() + ".";
    }

    private String sku(String name, int i) {
        var letters = Arrays.stream(name.replaceAll("[^A-Za-z0-9 ]", "").split("\\s+")).filter(w -> !w.isBlank())
                .map(w -> w.substring(0, 1).toUpperCase()).reduce("", String::concat);
        return "HT-" + letters + "-" + String.format("%03d", 100 + random.nextInt(900)) + "-" + i;
    }

    private String code(int len) {
        var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        var sb = new StringBuilder();
        for (int i = 0; i < len; i++) sb.append(chars.charAt(random.nextInt(chars.length())));
        return sb.toString();
    }

    private static BigDecimal money(double v) {
        return BigDecimal.valueOf(v).setScale(2, RoundingMode.HALF_UP);
    }
}
