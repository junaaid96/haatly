<div align="center">

<img src="frontend/public/favicon.svg" width="72" alt="Haatly logo" />

# Haatly

**An AI-powered, full-featured e-commerce platform — tell it the need, it fills the bag.**

Spring Boot 4 · Java 25 · Spring AI 2 · PostgreSQL 18 + pgvector · Angular 22 (zoneless, SSR, signals) · Tailwind CSS 4

![Java](https://img.shields.io/badge/Java-25-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?logo=springboot&logoColor=white)
![Spring AI](https://img.shields.io/badge/Spring%20AI-2.1-6DB33F?logo=spring&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18%20%2B%20pgvector-336791?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/tests-29%20backend%20%C2%B7%2018%20unit%20%C2%B7%2026%20e2e-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

<img src="docs/screenshots/01-home.png" alt="Haatly home page" width="900" />

</div>

> **No API key needed.** AI runs on a free local [Ollama](https://ollama.com) model by default, can switch to a free Groq / Gemini key, and every AI feature
> falls back to a deterministic implementation when no model is reachable — the store never breaks.

---

## Contents

- [Try it in 60 seconds (demo logins)](#demo-logins)
- [Features](#features) · [Unique features](#unique-features-with-screenshots)
- [More screenshots](#more-screenshots)
- [Architecture & design principles](#architecture--design-principles)
- [Tech stack](#tech-stack)
- [Run locally](#run-locally) · [AI setup & API keys](#ai-setup--do-i-need-an-api-key)
- [Testing](#testing) · [API docs](#api) · [License](#license)

## Demo logins

Every login page — storefront **and** admin — has **one-click demo buttons**, so you never have to type a password.

| Role     | Email                 | Password      |
|----------|-----------------------|---------------|
| Customer | `customer@haatly.dev` | `Customer@123` |
| Admin    | `admin@haatly.dev`    | `Admin@12345`  |

Test cards (payments are simulated): `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined. Any future expiry, any 3-digit CVC. Coupon `WELCOME10` gives 10 % off.

| Storefront login | Admin login |
|---|---|
| <img src="docs/screenshots/11-login-demo-buttons.png" width="440" /> | <img src="docs/screenshots/12-admin-login-demo-buttons.png" width="440" /> |

## Features

### Storefront
- **Catalog** with categories, brands, product **variants** (size/colour/finish with their own SKU, price delta and stock), image galleries and rich descriptions.
- **Search & filters**: full-text search, category/brand/price/rating/in-stock/on-sale filters, 6 sort orders, pagination — all URL-driven and shareable.
- **Product page**: variant picker, quantity, stock status, shipping/returns/points badges, tags, related & *frequently bought together*.
- **Cart** for guests and members (guest cart merges on sign-in), quantity updates, save-for-later via wishlist.
- **Wishlist**, **compare** (up to 4 products side by side), **recently viewed**.
- **Checkout**: saved or new address, Standard / Express / Pickup shipping, free-shipping threshold, 8 % tax, coupons, loyalty-point redemption, card (Luhn + expiry + CVC validated) or cash on delivery, live price quote.
- **Orders**: confirmation page, order history, detail with tracking timeline, **cancel** before shipping, **return requests** within 30 days.
- **Reviews & ratings** with verified-purchase badges, rating histogram and one review per customer.
- **Coupons & promotions** (percent / fixed, minimum spend, usage limits, expiry), **CMS promo banners**.
- **Loyalty programme**: 1 point per $1, Bronze/Silver/Gold tiers, 100-point welcome bonus, redeem up to 50 % of an order (100 pts = $1), points reversed on refunds.
- **Notifications** centre with unread badge (order updates, price drops, back-in-stock).
- **Customer account**: overview, orders, wishlist, alerts, address book, notifications, profile & password change.
- **Responsive** mobile-first UI, **dark / light mode**, accessible markup (labels, roles, keyboard support), SSR for fast first paint & SEO.

### Admin console
- **Dashboard**: 30-day revenue / orders / AOV / customers with trend, daily revenue chart, orders by status, revenue by category, top products, **abandoned carts**, recent orders, low-stock list, AI status & re-index.
- **Products**: create/edit/archive, variants & stock, image upload (auto-generated art if none), SEO fields, featured flag.
- **Inventory**: searchable stock table, low-stock filter, one-click restock (fires back-in-stock alerts).
- **Categories & brands** CRUD.
- **Orders & returns**: status filters, guarded status transitions (state machine), tracking numbers, notes to customer, refund approvals.
- **Coupons** CRUD, **CMS banners** with live preview, **users** (roles, enable/disable).

## Unique features (with screenshots)

| # | Feature | What makes it special |
|---|---------|-----------------------|
| 1 | 🪄 **AI Bundle Builder** | Type a need and a budget (“home office under $500”). Curated intent playbooks — or the LLM for anything else — split the need into slots; semantic search finds candidates; a lexical relevance guard drops noise; an exhaustive optimiser picks the combination that fills the most slots with the most relevant products **without ever exceeding the budget**. One click adds the whole bundle. |
| 2 | 🤖 **Haatly AI assistant (tool calling)** | Spring AI `ChatClient` with `@Tool` functions (`searchProducts`, `getProductDetails`, `buildBundle`) and per-conversation memory. Replies render product cards and bundles you can add to the cart from the chat. |
| 3 | 🔎 **Semantic smart search** | pgvector embeddings (`nomic-embed-text`, 768-d) + natural-language price parsing (“something to keep my coffee hot under $50”) with automatic keyword fallback. |
| 4 | 📝 **AI review insights** | Summary, sentiment, pros & cons generated from reviews; deterministic statistics-based insights when no model is available. |
| 5 | ✍️ **AI copywriter & SEO for admins** | Generates description, short pitch, tags, SEO title and meta description from a few keywords, in a chosen tone. |
| 6 | 📉 **Price history + price-drop alerts** | 90-day step chart, “lowest price in 90 days” badge, and alerts that notify you when the price reaches your target. |
| 7 | 🔔 **Back-in-stock alerts** | Subscribe on sold-out products; restocking in the admin inventory notifies everyone waiting. |
| 8 | 📡 **Live order tracking (SSE)** | Admin status changes stream instantly to the customer’s order page and notification bell via Server-Sent Events — no refresh. |
| 9 | ⌘ **Command palette** | `Ctrl/⌘ + K` anywhere: jump to products and pages, or hand the query to the AI assistant. |
| 10 | 🔁 **Returns workflow** | 30-day return window, reasons, admin approve-refund / decline, payment + loyalty reversal, all enforced by an explicit order state machine. |
| 11 | 🎁 **Loyalty tiers & points at checkout** | Live slider to redeem points (capped at 50 %), tier progress, welcome bonus via a domain event. |
| 12 | 🛒 **Abandoned-cart insights** | Dashboard surfaces idle carts with value and owner. |
| 13 | 🎨 **Generated product art** | Products created without images get a unique on-brand illustration automatically. |
| 14 | 👆 **One-click demo logins** | Customer and admin demo buttons on every login page. |

### 1 · AI Bundle Builder
<img src="docs/screenshots/07-ai-bundle-builder.png" width="900" />

### 2 · AI shopping assistant with tool calling
<img src="docs/screenshots/08-ai-assistant-chat.png" width="900" />

### 3 · Semantic smart search
<img src="docs/screenshots/06-smart-search.png" width="900" />

### 4 · AI review insights
<img src="docs/screenshots/05-ai-review-insights.png" width="900" />

### 5 · AI copywriter & SEO (admin)
<img src="docs/screenshots/27-admin-ai-copywriter.png" width="900" />

### 6 · Price history & price-drop alerts
| Product page | My alerts |
|---|---|
| <img src="docs/screenshots/04-price-history-and-alerts.png" width="440" /> | <img src="docs/screenshots/22-price-alerts.png" width="440" /> |

### 7 · Back-in-stock alerts & inventory restock
<img src="docs/screenshots/29-admin-inventory.png" width="900" />

### 8 · Live order tracking (SSE) & notifications
| Customer order page (live) | Admin status workflow |
|---|---|
| <img src="docs/screenshots/20-live-order-tracking.png" width="440" /> | <img src="docs/screenshots/26-admin-order-workflow.png" width="440" /> |

<img src="docs/screenshots/23-notifications.png" width="900" />

### 9 · Command palette
<img src="docs/screenshots/09-command-palette.png" width="900" />

### 10 · Returns & order history
<img src="docs/screenshots/24-order-history.png" width="900" />

### 11 · Loyalty tiers & points at checkout
| Account overview | Checkout |
|---|---|
| <img src="docs/screenshots/16-account-loyalty.png" width="440" /> | <img src="docs/screenshots/18-checkout.png" width="440" /> |

### 12 · Admin dashboard with abandoned carts
<img src="docs/screenshots/25-admin-dashboard.png" width="900" />

### 13 · Generated product art & admin products
<img src="docs/screenshots/28-admin-products.png" width="900" />

### 14 · One-click demo logins
See [Demo logins](#demo-logins).

## More screenshots

| | |
|---|---|
| **Catalog & filters**<br><img src="docs/screenshots/02-catalog-filters.png" width="440" /> | **Product detail**<br><img src="docs/screenshots/03-product-detail.png" width="440" /> |
| **Compare**<br><img src="docs/screenshots/10-compare.png" width="440" /> | **Dark mode**<br><img src="docs/screenshots/13-dark-mode.png" width="440" /> |
| **Cart**<br><img src="docs/screenshots/17-cart.png" width="440" /> | **Order confirmation**<br><img src="docs/screenshots/19-order-confirmation.png" width="440" /> |
| **Wishlist**<br><img src="docs/screenshots/21-wishlist.png" width="440" /> | **Admin · CMS banners**<br><img src="docs/screenshots/30-admin-cms-banners.png" width="440" /> |
| **Admin · coupons**<br><img src="docs/screenshots/31-admin-coupons.png" width="440" /> | **Admin · users**<br><img src="docs/screenshots/32-admin-users.png" width="440" /> |
| **Admin · categories & brands**<br><img src="docs/screenshots/33-admin-categories-brands.png" width="440" /> | **Mobile**<br><img src="docs/screenshots/14-mobile-home.png" width="200" /> <img src="docs/screenshots/15-mobile-product.png" width="200" /> |

## Architecture & design principles

```mermaid
flowchart LR
  subgraph Browser
    UI["Angular 22 SPA<br/>standalone · zoneless · signals"]
  end
  subgraph SSR["Angular SSR (Express)"]
    R["Server-rendered home & product pages"]
  end
  subgraph API["Spring Boot 4 · Java 25 (virtual threads)"]
    SEC["Security<br/>stateless JWT"]
    CAT["catalog"]
    CART["cart"]
    ORD["order<br/>state machine · pricing"]
    PAY["payment<br/>Strategy: Card / COD"]
    LOY["loyalty"]
    NOTI["notification<br/>SSE streams"]
    AI["ai<br/>AiGateway · tools · bundles"]
    ADM["admin · banner · coupon · review · alert · user"]
  end
  DB[("PostgreSQL 18<br/>+ pgvector")]
  LLM["Ollama (default) or<br/>OpenAI-compatible: Groq / Gemini"]

  UI -->|REST + JWT| SEC
  UI -->|SSE| NOTI
  R --> UI
  SEC --> CAT & CART & ORD & ADM & AI
  ORD --> PAY
  ORD -. domain events .-> NOTI
  ORD -. domain events .-> LOY
  CAT -. ProductChangedEvent .-> AI
  CAT & CART & ORD & LOY & ADM --> DB
  AI -->|embeddings / vector search| DB
  AI -->|Spring AI ChatClient| LLM
```

**Backend**
- **Package-by-feature** (`catalog`, `cart`, `order`, `loyalty`, `ai`, …): each feature owns its entities, repositories, services, controllers and DTOs — high cohesion, low coupling.
- **SOLID**: thin controllers → transactional services → repositories. Payment uses the **Strategy** pattern (`PaymentProcessor` → `CardPaymentProcessor`, `CashOnDeliveryProcessor`, picked by `PaymentGateway`); AI providers sit behind one `AiGateway` (Ollama / OpenAI-compatible / none).
- **Domain events** decouple features: order status changes → notifications + loyalty; user registration → welcome bonus; product changes → re-embedding. No cyclic package dependencies.
- **Explicit order state machine** (`OrderWorkflow`) for admin transitions, cancellation and the 30-day return window.
- **Java records** for every DTO with **mappers** (entities never leave the service layer); Bean Validation on requests.
- **RFC 9457 ProblemDetail** errors from one `GlobalExceptionHandler`.
- **Correct transactions**: `@Transactional(readOnly = true)` reads, transactional facades for multi-step operations, `open-in-view: false`.
- **No N+1**: fetch joins and `default_batch_fetch_size`.
- **Flyway** migrations, `ddl-auto: validate`, **virtual threads**, Actuator health, springdoc OpenAPI.
- **Graceful AI degradation**: every AI feature has a deterministic fallback (keyword search, heuristic bundles, statistics-based insights, template copy).

**Frontend**
- **Standalone components, zoneless change detection, signals** everywhere; `OnPush` by default.
- **Smart vs presentational components**: pages own data + state; `shared/ui` components (product card, price, rating, timeline, charts) are pure inputs/outputs.
- **Signal stores** (`CartStore`, `WishlistStore`, `CompareStore`, `AssistantStore`, `ThemeStore`, …) instead of ad-hoc services; no logic in templates (computed signals and pure functions instead).
- **Typed reactive forms** with custom validators (Luhn, expiry, password match).
- **Functional interceptors** (JWT, guest cart id, session expiry) and **guards** (auth, admin, guest); **lazy-loaded routes**; SSR + hydration with event replay; view transitions.
- **KISS / DRY / YAGNI**: Tailwind design tokens + a small set of component classes; one shared login form drives both login pages.

**Project layout**
```
haatly/
├── backend/            Spring Boot 4 API (dev.haatly.<feature>)
│   └── src/main/resources/db/migration   Flyway SQL
├── frontend/           Angular 22 app (src/app/{core,shared,layout,features})
│   ├── e2e/            Playwright end-to-end tests
│   └── scripts/        screenshot generator for this README
├── docs/screenshots/
├── docker-compose.yml  Full stack: Postgres + pgvector, API, SSR web (+ optional Ollama)
│                       (backend/Dockerfile, frontend/Dockerfile)
└── .env                non-secret defaults (no keys required)
```

## Tech stack

| Layer | Technology |
|---|---|
| Language/runtime | Java 25 (virtual threads), TypeScript 6, Node 22 |
| Backend | Spring Boot 4.2, Spring Security 7 (JWT resource server), Spring Data JPA / Hibernate 7, Flyway, Bean Validation, Actuator, springdoc-openapi 3, Jackson 3 |
| AI | Spring AI 2.1 — `ChatClient`, `@Tool` calling, chat memory, structured output, embeddings; Ollama (default), OpenAI-compatible (Groq, Gemini) |
| Data | PostgreSQL 18 + pgvector |
| Frontend | Angular 22 (standalone, zoneless, signals, SSR/hydration), Tailwind CSS 4, Lucide icons |
| Quality | JUnit 5, AssertJ, Mockito, Testcontainers, Vitest, Playwright, ESLint (angular-eslint), Prettier |

## Run with Docker (one command)

**Prerequisite:** Docker with Compose v2 (Docker Desktop, or Colima + the `docker` / `docker-compose` CLI on macOS).

```bash
git clone https://github.com/junaaid96/haatly.git
cd haatly
docker compose up -d --build        # Postgres 18 + pgvector, Spring Boot API, Angular SSR storefront (first build takes a few minutes)
```

Then open **http://localhost:4201** (customer demo: `customer@haatly.dev` / `Customer@123`, admin: `admin@haatly.dev` / `Admin@12345`).
The API is on http://localhost:8081 (health: `/actuator/health`, docs: `/swagger-ui.html`).

| Service | What it is | Port |
|---|---|---|
| `frontend` | Angular SSR on Node (non-root); proxies `/api` and `/media` to the API, so the browser stays same-origin | 4201 |
| `backend` | Spring Boot 4 / Java 25 JRE, non-root, waits for a healthy database | 8081 |
| `postgres` | PostgreSQL 18 + pgvector with a named volume (`haatly-pgdata`) | 5433 (host) |
| `ollama` | Optional local AI, only with `--profile ai` | 11434 |

```bash
docker compose --profile ai up -d                                           # add Ollama (no API key needed)
docker compose exec ollama sh -c "ollama pull qwen2.5:1.5b && ollama pull nomic-embed-text"   # one-time model download
docker compose ps                                                           # services report (healthy) when ready
docker compose logs -f backend                                              # follow the API log
docker compose down                                                         # stop, keep data (add -v to wipe database and uploads)
```

Notes: ports can be changed with `FRONTEND_PORT`, `BACKEND_PORT` and `POSTGRES_PORT`; to use an Ollama already running on the host set
`DOCKER_OLLAMA_URL=http://host.docker.internal:11434`. When serving on a domain other than `localhost`, add it to `NG_ALLOWED_HOSTS` (Angular SSR host check) and set `CORS_ORIGINS` / `MEDIA_BASE_URL`.

## Run locally (without Docker for the app)

**Prerequisites**: Java 25, Node 22+, Docker (or any PostgreSQL 18 with pgvector on port 5433), optionally [Ollama](https://ollama.com).

```bash
git clone https://github.com/junaaid96/haatly.git && cd haatly

# 1. Database (Postgres 18 + pgvector on localhost:5433)
docker compose up -d postgres

# 2. (optional, free) local AI — skip it and Haatly still works with fallbacks
ollama pull qwen2.5:1.5b && ollama pull nomic-embed-text

# 3. Backend → http://localhost:8081  (migrates + seeds demo data on first start)
cd backend && ./mvnw spring-boot:run

# 4. Frontend → http://localhost:4201
cd ../frontend && npm ci && npm start
```

Configuration lives in [`.env`](.env) (imported automatically by Spring Boot). Production SSR build: `npm run build && npm run serve:ssr` (when deploying, add your domain to `security.allowedHosts` in `frontend/angular.json`).

## AI setup — do I need an API key?

**No.** Choose one:

| Option | Cost | Setup |
|---|---|---|
| **Ollama (default)** | Free, local, private | `ollama pull qwen2.5:1.5b` and `ollama pull nomic-embed-text`. Bigger models (e.g. `qwen2.5:7b`) give better answers: set `OLLAMA_CHAT_MODEL`. |
| **Groq** (free tier) | Free key | Create a key at [console.groq.com/keys](https://console.groq.com/keys). In `.env`: `AI_CHAT_PROVIDER=openai`, `OPENAI_API_KEY=<key>`, `OPENAI_BASE_URL=https://api.groq.com/openai/v1`, `OPENAI_CHAT_MODEL=llama-3.3-70b-versatile`. Keep `AI_EMBEDDING_PROVIDER=ollama` (or `none`) — Groq has no embeddings. |
| **Google Gemini** (free tier) | Free key | Create a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). In `.env`: `AI_CHAT_PROVIDER=openai`, `AI_EMBEDDING_PROVIDER=openai`, `OPENAI_API_KEY=<key>`, `OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`, `OPENAI_CHAT_MODEL=gemini-2.5-flash`, `OPENAI_EMBEDDING_MODEL=gemini-embedding-001`. |
| **None** | Free | `AI_CHAT_PROVIDER=none`, `AI_EMBEDDING_PROVIDER=none` — keyword search, heuristic bundles and statistical review insights. |

Never commit real keys — put them in your shell environment or an untracked `.env.local`. `GET /api/ai/status` (and the admin dashboard) shows what is active. After switching embedding providers, press **Re-index** on the dashboard.

## Testing

```bash
# Backend: unit + integration tests (Testcontainers when Docker is available, else local DB `haatly_test` on 5433)
cd backend && ./mvnw verify

# Frontend: lint + unit tests (Vitest) + production build
cd frontend && npm run lint && npm test && npm run build

# End-to-end (Playwright, Chromium) against the running stack — fails on ANY browser console error/warning
npx playwright install chromium && npm run e2e

# Regenerate README screenshots
node scripts/screenshots.mjs
```

The 26 Playwright scenarios cover guest browsing & filtering, product variants, compare, smart search, command palette, dark mode, guest→member cart merge, checkout with coupon & card, declined card, cash on delivery, registration with welcome points, wishlist, price & stock alerts, addresses/profile, live SSE order tracking, cancellation, return → refund, admin product creation with the AI copywriter, inventory restock, coupons, CMS banners, users and the AI bundle builder / assistant / review insights.

## API

- Swagger UI: <http://localhost:8081/swagger-ui.html> · OpenAPI: <http://localhost:8081/v3/api-docs>
- Health: <http://localhost:8081/actuator/health>

## License

[MIT](LICENSE) © 2026 Md. Junaidul Islam
