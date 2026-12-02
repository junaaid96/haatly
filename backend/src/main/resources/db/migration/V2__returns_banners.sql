-- Returns: customers can request a return after delivery; admins approve (refund) or decline.
ALTER TABLE orders ADD COLUMN return_reason VARCHAR(500);

-- Lightweight CMS for storefront promo banners.
CREATE TABLE banners
(
    id         BIGSERIAL PRIMARY KEY,
    title      VARCHAR(120) NOT NULL,
    subtitle   VARCHAR(240),
    cta_label  VARCHAR(40)  NOT NULL,
    cta_link   VARCHAR(200) NOT NULL,
    accent     VARCHAR(16)  NOT NULL DEFAULT '#ea580c',
    emoji      VARCHAR(16),
    active     BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order INT          NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_banners_active ON banners (active, sort_order);

INSERT INTO banners (title, subtitle, cta_label, cta_link, accent, emoji, sort_order)
VALUES ('Work-from-home week', 'Desks, chairs and lamps up to 25% off — or let the AI build your setup.', 'Build my setup',
        '/bundle?need=Home%20office%20setup%20under%20%24500', '#ea580c', '🪴', 1),
       ('Coffee, but better', 'Grinders, pour-overs and beans picked by our baristas.', 'Shop coffee',
        '/products?category=coffee-kitchen', '#7c3aed', '☕', 2);
