-- Haatly core schema
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    email           VARCHAR(160) NOT NULL UNIQUE,
    password_hash   VARCHAR(100) NOT NULL,
    full_name       VARCHAR(120) NOT NULL,
    phone           VARCHAR(40),
    role            VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER',
    loyalty_points  INT          NOT NULL DEFAULT 0,
    enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE addresses (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    label        VARCHAR(40)  NOT NULL DEFAULT 'Home',
    full_name    VARCHAR(120) NOT NULL,
    phone        VARCHAR(40)  NOT NULL,
    line1        VARCHAR(200) NOT NULL,
    line2        VARCHAR(200),
    city         VARCHAR(80)  NOT NULL,
    state        VARCHAR(80),
    postal_code  VARCHAR(20)  NOT NULL,
    country      VARCHAR(60)  NOT NULL DEFAULT 'United States',
    is_default   BOOLEAN      NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_addresses_user ON addresses (user_id);

CREATE TABLE categories (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(80)  NOT NULL,
    slug         VARCHAR(100) NOT NULL UNIQUE,
    description  VARCHAR(500),
    icon         VARCHAR(16),
    accent       VARCHAR(16),
    sort_order   INT NOT NULL DEFAULT 0
);

CREATE TABLE brands (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(80)  NOT NULL,
    slug         VARCHAR(100) NOT NULL UNIQUE,
    description  VARCHAR(500)
);

CREATE TABLE products (
    id                 BIGSERIAL PRIMARY KEY,
    name               VARCHAR(160)  NOT NULL,
    slug               VARCHAR(180)  NOT NULL UNIQUE,
    short_description  VARCHAR(300),
    description        TEXT,
    category_id        BIGINT        NOT NULL REFERENCES categories (id),
    brand_id           BIGINT        REFERENCES brands (id),
    base_price         NUMERIC(12,2) NOT NULL,
    compare_at_price   NUMERIC(12,2),
    featured           BOOLEAN       NOT NULL DEFAULT FALSE,
    active             BOOLEAN       NOT NULL DEFAULT TRUE,
    tags               VARCHAR(400),
    seo_title          VARCHAR(160),
    seo_description    VARCHAR(320),
    rating_avg         NUMERIC(3,2)  NOT NULL DEFAULT 0,
    rating_count       INT           NOT NULL DEFAULT 0,
    sold_count         INT           NOT NULL DEFAULT 0,
    review_summary     TEXT,
    review_summary_at  TIMESTAMPTZ,
    created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category ON products (category_id);
CREATE INDEX idx_products_brand ON products (brand_id);
CREATE INDEX idx_products_search ON products USING gin (to_tsvector('english', name || ' ' || coalesce(short_description, '') || ' ' || coalesce(tags, '')));

CREATE TABLE product_images (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT       NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    url         VARCHAR(500) NOT NULL,
    alt         VARCHAR(200),
    sort_order  INT          NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_images_product ON product_images (product_id);

CREATE TABLE product_variants (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT        NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    sku         VARCHAR(64)   NOT NULL UNIQUE,
    name        VARCHAR(120)  NOT NULL,
    color       VARCHAR(40),
    size        VARCHAR(40),
    price       NUMERIC(12,2) NOT NULL,
    stock       INT           NOT NULL DEFAULT 0,
    version     BIGINT        NOT NULL DEFAULT 0
);
CREATE INDEX idx_variants_product ON product_variants (product_id);

CREATE TABLE price_history (
    id           BIGSERIAL PRIMARY KEY,
    product_id   BIGINT        NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    price        NUMERIC(12,2) NOT NULL,
    recorded_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_price_history_product ON price_history (product_id, recorded_at);

CREATE TABLE carts (
    id          UUID PRIMARY KEY,
    user_id     BIGINT UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
    id          BIGSERIAL PRIMARY KEY,
    cart_id     UUID    NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
    variant_id  BIGINT  NOT NULL REFERENCES product_variants (id) ON DELETE CASCADE,
    quantity    INT     NOT NULL CHECK (quantity > 0),
    added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (cart_id, variant_id)
);

CREATE TABLE wishlist_items (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    product_id  BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, product_id)
);

CREATE TABLE coupons (
    id           BIGSERIAL PRIMARY KEY,
    code         VARCHAR(40)   NOT NULL UNIQUE,
    description  VARCHAR(200),
    type         VARCHAR(20)   NOT NULL,
    value        NUMERIC(12,2) NOT NULL,
    min_order    NUMERIC(12,2) NOT NULL DEFAULT 0,
    max_uses     INT,
    used_count   INT           NOT NULL DEFAULT 0,
    expires_at   TIMESTAMPTZ,
    active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE orders (
    id                BIGSERIAL PRIMARY KEY,
    order_number      VARCHAR(24)   NOT NULL UNIQUE,
    user_id           BIGINT        NOT NULL REFERENCES users (id),
    status            VARCHAR(20)   NOT NULL,
    subtotal          NUMERIC(12,2) NOT NULL,
    discount          NUMERIC(12,2) NOT NULL DEFAULT 0,
    points_discount   NUMERIC(12,2) NOT NULL DEFAULT 0,
    shipping          NUMERIC(12,2) NOT NULL DEFAULT 0,
    tax               NUMERIC(12,2) NOT NULL DEFAULT 0,
    total             NUMERIC(12,2) NOT NULL,
    coupon_code       VARCHAR(40),
    points_redeemed   INT           NOT NULL DEFAULT 0,
    points_earned     INT           NOT NULL DEFAULT 0,
    shipping_method   VARCHAR(20)   NOT NULL,
    ship_full_name    VARCHAR(120)  NOT NULL,
    ship_phone        VARCHAR(40)   NOT NULL,
    ship_line1        VARCHAR(200)  NOT NULL,
    ship_line2        VARCHAR(200),
    ship_city         VARCHAR(80)   NOT NULL,
    ship_state        VARCHAR(80),
    ship_postal_code  VARCHAR(20)   NOT NULL,
    ship_country      VARCHAR(60)   NOT NULL,
    payment_method    VARCHAR(20)   NOT NULL,
    payment_status    VARCHAR(20)   NOT NULL,
    payment_ref       VARCHAR(60),
    card_last4        VARCHAR(4),
    tracking_number   VARCHAR(40),
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user ON orders (user_id, created_at DESC);
CREATE INDEX idx_orders_status ON orders (status);

CREATE TABLE order_items (
    id            BIGSERIAL PRIMARY KEY,
    order_id      BIGINT        NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id    BIGINT        NOT NULL REFERENCES products (id),
    variant_id    BIGINT        REFERENCES product_variants (id) ON DELETE SET NULL,
    product_name  VARCHAR(160)  NOT NULL,
    product_slug  VARCHAR(180)  NOT NULL,
    variant_name  VARCHAR(120),
    sku           VARCHAR(64),
    image_url     VARCHAR(500),
    unit_price    NUMERIC(12,2) NOT NULL,
    quantity      INT           NOT NULL,
    line_total    NUMERIC(12,2) NOT NULL
);
CREATE INDEX idx_order_items_order ON order_items (order_id);
CREATE INDEX idx_order_items_product ON order_items (product_id);

CREATE TABLE order_events (
    id          BIGSERIAL PRIMARY KEY,
    order_id    BIGINT       NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    status      VARCHAR(20)  NOT NULL,
    note        VARCHAR(300),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_order_events_order ON order_events (order_id, created_at);

CREATE TABLE reviews (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT       NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    user_id     BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    rating      INT          NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title       VARCHAR(120),
    body        TEXT         NOT NULL,
    verified    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    UNIQUE (product_id, user_id)
);
CREATE INDEX idx_reviews_product ON reviews (product_id, created_at DESC);

CREATE TABLE product_alerts (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    product_id    BIGINT        NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    type          VARCHAR(20)   NOT NULL,
    target_price  NUMERIC(12,2),
    active        BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    triggered_at  TIMESTAMPTZ,
    UNIQUE (user_id, product_id, type)
);

CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type        VARCHAR(30)  NOT NULL,
    title       VARCHAR(160) NOT NULL,
    message     VARCHAR(500) NOT NULL,
    link        VARCHAR(300),
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications (user_id, created_at DESC);

CREATE TABLE loyalty_transactions (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    points      INT          NOT NULL,
    reason      VARCHAR(160) NOT NULL,
    order_id    BIGINT       REFERENCES orders (id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Spring AI PgVectorStore table (nomic-embed-text / 768 dims)
CREATE TABLE vector_store (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content    TEXT,
    metadata   JSON,
    embedding  vector(768)
);
CREATE INDEX vector_store_embedding_idx ON vector_store USING hnsw (embedding vector_cosine_ops);
