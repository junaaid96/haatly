package dev.haatly;

import dev.haatly.seed.DemoDataSeeder;
import dev.haatly.support.CleanMigrateConfig;
import dev.haatly.support.TestDatabase;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Boots the whole application against Postgres and drives the main REST flows over HTTP. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(CleanMigrateConfig.class)
class HaatlyApiIntegrationTest {

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        TestDatabase.register(registry);
    }

    @Value("${local.server.port}")
    int port;
    @Autowired
    JsonMapper json;
    private final HttpClient http = HttpClient.newHttpClient();

    record Res(int status, JsonNode body, HttpResponse<String> raw) {
    }

    private Res call(String method, String path, Object body, String token) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json")
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                        : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)));
        if (token != null) builder.header("Authorization", "Bearer " + token);
        var res = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        var node = res.body() == null || res.body().isBlank() ? null : json.readTree(res.body());
        return new Res(res.statusCode(), node, res);
    }

    private String login(String email, String password) throws Exception {
        var res = call("POST", "/api/auth/login", Map.of("email", email, "password", password), null);
        assertThat(res.status()).isEqualTo(200);
        return res.body().get("token").asString();
    }

    @Test
    void catalogIsSeededAndSearchable() throws Exception {
        var page = call("GET", "/api/catalog/products?category=home-office&sort=price_asc", null, null);
        assertThat(page.status()).isEqualTo(200);
        assertThat(page.body().get("content").size()).isPositive();

        var detail = call("GET", "/api/catalog/products/nordlys-standing-desk", null, null);
        assertThat(detail.body().get("variants").size()).isGreaterThanOrEqualTo(2);

        var missing = call("GET", "/api/catalog/products/does-not-exist", null, null);
        assertThat(missing.status()).isEqualTo(404);
        assertThat(missing.raw().headers().firstValue("Content-Type")).hasValueSatisfying(v -> assertThat(v).contains("problem+json"));
    }

    @Test
    void aiDegradesGracefullyWithoutAnyModel() throws Exception {
        var status = call("GET", "/api/ai/status", null, null);
        assertThat(status.status()).isEqualTo(200);

        var search = call("GET", "/api/ai/search?q=quiet%20wireless%20mouse%20under%20%2450", null, null);
        assertThat(search.status()).isEqualTo(200);
        assertThat(search.body().get("products").size()).isPositive();

        var bundle = call("POST", "/api/ai/bundle", Map.of("need", "home office setup", "budget", 500), null);
        assertThat(bundle.status()).isEqualTo(200);
        assertThat(bundle.body().get("total").asDouble()).isLessThanOrEqualTo(500);

        var chat = call("POST", "/api/ai/chat", Map.of("message", "I need a mouse"), null);
        assertThat(chat.status()).isEqualTo(200);
        assertThat(chat.body().get("reply").asString()).isNotBlank();
    }

    @Test
    void customerCheckoutCancelAndSecurity() throws Exception {
        assertThat(call("GET", "/api/orders", null, null).status()).isEqualTo(401);
        var token = login(DemoDataSeeder.CUSTOMER_EMAIL, DemoDataSeeder.CUSTOMER_PASSWORD);
        assertThat(call("GET", "/api/admin/dashboard", null, token).status()).isEqualTo(403);

        var variantId = call("GET", "/api/catalog/products/inkwell-dot-grid-notebook", null, null)
                .body().get("variants").get(0).get("id").asLong();
        call("DELETE", "/api/cart", null, token);
        assertThat(call("POST", "/api/cart/items", Map.of("variantId", variantId, "quantity", 2), token).status()).isEqualTo(200);

        var address = Map.of("fullName", "Test Shopper", "phone", "+1 555 0100", "line1", "1 Main St",
                "city", "Seattle", "postalCode", "98101", "country", "United States");
        var card = Map.of("number", "4242 4242 4242 4242", "expiry", "12/40", "cvc", "123", "holder", "Test Shopper");
        var declined = Map.of("number", "4000 0000 0000 0002", "expiry", "12/40", "cvc", "123", "holder", "Test Shopper");

        var decline = call("POST", "/api/checkout", Map.of("address", address, "shippingMethod", "STANDARD",
                "couponCode", "WELCOME10", "pointsToRedeem", 0, "paymentMethod", "CARD", "card", declined), token);
        assertThat(decline.status()).as(String.valueOf(decline.body())).isEqualTo(402);

        var order = call("POST", "/api/checkout", Map.of("address", address, "shippingMethod", "STANDARD",
                "couponCode", "WELCOME10", "pointsToRedeem", 0, "paymentMethod", "CARD", "card", card), token);
        assertThat(order.status()).isIn(200, 201);
        assertThat(order.body().get("status").asString()).isEqualTo("PAID");
        assertThat(order.body().get("discount").asDouble()).isPositive();
        var number = order.body().get("orderNumber").asString();

        assertThat(call("GET", "/api/cart", null, token).body().get("items").size()).isZero();

        var cancelled = call("POST", "/api/orders/" + number + "/cancel", null, token);
        assertThat(cancelled.body().get("status").asString()).isEqualTo("CANCELLED");
        assertThat(call("POST", "/api/orders/" + number + "/return", Map.of("reason", "Changed my mind"), token).status())
                .isEqualTo(409);
    }

    @Test
    void registrationGrantsWelcomePoints() throws Exception {
        var res = call("POST", "/api/auth/register",
                Map.of("fullName", "New Shopper", "email", "new.shopper@haatly.dev", "password", "Shopper123"), null);
        assertThat(res.status()).isIn(200, 201);
        var token = res.body().get("token").asString();
        var loyalty = call("GET", "/api/loyalty", null, token);
        assertThat(loyalty.body().get("balance").asInt()).isEqualTo(100);
    }

    @Test
    void adminDashboardAndOrderWorkflow() throws Exception {
        var token = login(DemoDataSeeder.ADMIN_EMAIL, DemoDataSeeder.ADMIN_PASSWORD);
        var dash = call("GET", "/api/admin/dashboard", null, token);
        assertThat(dash.status()).isEqualTo(200);
        assertThat(dash.body().get("kpis").get("revenue30d").asDouble()).isPositive();

        var inventory = call("GET", "/api/admin/inventory?lowOnly=true", null, token);
        assertThat(inventory.status()).isEqualTo(200);

        var processing = call("GET", "/api/admin/orders?status=PROCESSING", null, token).body().get("content");
        assertThat(processing.size()).isPositive();
        var number = processing.get(0).get("orderNumber").asString();
        var illegal = call("PATCH", "/api/admin/orders/" + number + "/status", Map.of("status", "DELIVERED"), token);
        assertThat(illegal.status()).isEqualTo(409);
        var shipped = call("PATCH", "/api/admin/orders/" + number + "/status",
                Map.of("status", "SHIPPED", "trackingNumber", "TRK-1"), token);
        assertThat(shipped.status()).isEqualTo(200);
        assertThat(shipped.body().get("status").asString()).isEqualTo("SHIPPED");
    }
}
