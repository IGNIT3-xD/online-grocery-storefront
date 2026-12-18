# DhakaGrocery — Online Grocery Delivery

A mobile-first grocery delivery storefront built for Dhaka, optimized for slow mobile networks, one-minute checkout, and strict server-side business rule enforcement.

Built with **Next.js 16 (App Router + Turbopack)**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query v5**, **Zustand**, **Prisma 7**, **Neon PostgreSQL**, and **Serwist PWA**.

---

## Screenshots

| Catalogue | Product Detail | Cart & Rules |
| :---: | :---: | :---: |
| ![Catalogue](docs/catalogue.png) | ![Product](docs/product-detail.png) | ![Cart](docs/cart.png) |

| Checkout (Address + Slot) | Order Confirmation | My Orders |
| :---: | :---: | :---: |
| ![Checkout](docs/checkout.png) | ![Order Confirmation](docs/order-confirmation.png) | ![My Orders](docs/my-orders.png) |

Login (Demo One-Tap)
![Login](docs/login.png)

---

## Features

- **Mobile-first catalogue** — category chips, debounced search (`?q=`), BDT pricing, skeleton loaders, and one-tap add-to-cart.
- **Local-first cart** — persisted in `localStorage` via Zustand; survives reloads, tab closes, and network drops.
- **Rule-aware UX** — live minimum-order (`৳500`) and free-delivery (`৳1,500`) progress banners, shortfall messaging, and net-saving feedback when coupons change delivery fees.
- **One-page checkout** — address, 2-hour delivery slot picker, coupon validation, cash on delivery, and idempotent order submission.
- **Atomic slot capacity** — conditional `UPDATE` inside a database transaction prevents slot overselling under concurrent requests.
- **Idempotent order creation** — `Idempotency-Key` header with payload hashing prevents duplicate orders on retries/timeouts.
- **Guest checkout + optional login** — local dummy users with cookie-based sessions; one-tap demo login.
- **My Orders & order detail** — works for both logged-in customers and guests (via guest token), with ownership checks.
- **PWA** — installable manifest, offline fallback page, and a slow-network caching policy that never caches money or auth endpoints.
- **Unit-tested rules engine** — Vitest table tests for pricing, coupons, and Dhaka-time slot boundaries.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui theme tokens |
| Server State | TanStack Query v5 |
| Client State | Zustand (`persist` middleware → `localStorage`) |
| Database | Neon PostgreSQL |
| ORM | Prisma 7 (`prisma-client` generator + `@prisma/adapter-pg`) |
| Auth | Local dummy users + HMAC-SHA256 httpOnly cookie session |
| Catalog Data | Local dummy JSON (`data/products.json`, `data/categories.json`, `data/users.json`) |
| PWA | Serwist (`@serwist/turbopack` + `serwist`) |
| Testing | Vitest 3 |
| Deployment | Vercel (`sin1` region) |

---

## Getting Started

### Prerequisites

- Node.js **20+**
- A [Neon](https://neon.tech) PostgreSQL database (pooled + direct connection strings)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```bash
# Pooled connection — used by the app at runtime (PrismaPg adapter)
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"

# Direct connection — used only by Prisma CLI / migrations (no "-pooler")
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"

# 32+ character random string used to sign session cookies
SESSION_SECRET="generate-with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""

# Optional overrides
CURRENCY_RATE_BDT="125"
```

> **Why two URLs?** Neon's pooler (PgBouncer) multiplexes connections for serverless runtime queries, but does not support session-level features required by `prisma migrate`. Runtime uses `DATABASE_URL` (pooled); CLI migrations use `DIRECT_URL` (direct).

### 3. Run database migrations & seed

```bash
npx prisma migrate deploy
npx prisma db seed
```

Seed creates 3 coupons (`WELCOME100`, `FREEDEL`, `SAVE10`) and 7 days of 2-hour delivery slots (10:00–22:00 Dhaka time, capacity 20 per window).

### 4. Start the development server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 5. Run tests

```bash
npm test
```

Runs Vitest unit tests for pricing boundaries (`৳499`/`৳500`/`৳1,499`/`৳1,500`), coupon edge cases (below minimum, free-delivery removal, caps), and Dhaka-time slot eligibility.

### 6. Production build (local PWA verification)

```bash
npm run build
npm run start
```

The service worker is disabled in `next dev` and registers only in production builds.

---

## Demo Accounts

| Username | Password | Profile |
| --- | --- | --- |
| `tanvir` | `tanvir123` | Tanvir Ahmed · Dhanmondi |
| `nusrat` | `nusrat123` | Nusrat Jahan · Gulshan 2 |
| `sakib` | `sakib123` | Sakib Hasan · Uttara |
| `farhana` | `farhana123` | Farhana Akter · Mirpur DOHS |

The `/login` page also includes a **One-tap demo login** button (signs in as `tanvir`). Guest checkout works without signing in.

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/catalog/categories` | Grocery categories |
| `GET` | `/api/catalog/products` | List/search/filter products (`q`, `category`, `limit`, `skip`) |
| `GET` | `/api/catalog/products/[id]` | Single product |
| `GET` | `/api/slots` | Eligible delivery slots grouped by Dhaka date |
| `POST` | `/api/coupons/validate` | Validate coupon against current cart lines |
| `POST` | `/api/orders` | Create order (requires `Idempotency-Key`) |
| `GET` | `/api/orders` | List orders for session user or guest token |
| `GET` | `/api/orders/[id]` | Order detail (ownership checked) |
| `POST` | `/api/auth/login` | Sign in with dummy user credentials |
| `POST` | `/api/auth/logout` | Clear session cookie |
| `GET` | `/api/auth/me` | Current session user |

---

## Assumptions

1. **Catalog data:** "DummyJSON" is implemented as local dummy JSON (`data/*.json`) rather than an external API, removing external network dependencies.
2. **Currency:** Fixed conversion `1 USD = ৳125`, rounded to whole BDT taka, stored as integers.
3. **Free delivery threshold:** "Above ৳1,500" is treated as inclusive (`>= ৳1,500`) to avoid off-by-one ambiguity.
4. **Delivery fee:** Flat `৳60` when discounted merchandise subtotal is below `৳1,500`.
5. **Minimum order:** `৳500` applies to discounted merchandise subtotal (after coupon discount, excluding delivery fee).
6. **Coupon stacking:** One coupon per order.
7. **Delivery hours:** Slots are non-overlapping 2-hour windows between `10:00` and `22:00` `Asia/Dhaka` (UTC+6, no DST). No slot ends after `22:00`; last window is `20:00–22:00`.
8. **Earliest slot:** Slot start must be at least 2 hours from server time.
9. **Slot capacity:** 20 orders per window (configurable in `SLOT_CONFIG`).
10. **Payment:** Cash on delivery for MVP.
11. **Auth:** Guest checkout allowed; login required only for profile-based order filtering and prefilling checkout details.

---

## Key Decisions & Why

### 1. Server-authoritative rules engine in a pure module
All pricing, coupon, and slot eligibility logic lives in `lib/rules/*` as pure functions with zero DB or framework dependencies. Both API routes (server truth) and UI components (live cart feedback) call the same functions, and Vitest locks down edge cases.

### 2. Coupon edge cases are surfaced, not silently "fixed"
- If a coupon drops the cart below `৳500` (e.g., `৳550 - ৳100 = ৳450`), the order is blocked with the exact shortfall (`Add ৳50 more`) and the coupon is not auto-removed.
- If a coupon drops the subtotal below `৳1,500`, the `৳60` delivery fee is re-applied and the response reports the net saving so there is no surprise fee at the final step.

### 3. Atomic slot reservation via raw conditional UPDATE
Slot capacity cannot use a read-then-write pattern. Inside `prisma.$transaction`, we issue:

```sql
UPDATE slot_capacity
SET booked_count = booked_count + 1
WHERE slot_start = $1 AND booked_count < capacity
RETURNING slot_start
```

If 0 rows return, the route throws `SLOT_FULL` and rolls back. Prisma's typed query API compares columns to values rather than columns to columns, so raw SQL is used deliberately for this single critical query; all other queries stay typed.

### 4. Idempotent order creation + payload hash
The checkout page generates a `crypto.randomUUID()` idempotency key on mount and reuses it on every retry. The server stores the key, scope, payload hash, and order ID in the same transaction as the order. Replaying the same key + payload returns the existing order (`200`); reusing the key with a different payload returns `409 IDEMPOTENCY_KEY_REUSED`.

### 5. Local-first cart & guest token
Cart lines, applied coupon, and a browser-scoped `guestToken` live in Zustand persisted to `localStorage` (`skipHydration: true` + explicit client rehydration to avoid SSR mismatch). A dropped connection never loses the basket or checkout progress. Offline auto-submit is intentionally avoided; users retry manually with the same idempotency key.

### 6. Prisma 7 + `@prisma/adapter-pg` + Neon
- Uses `prisma-client` generator (Prisma 7) with a custom output path (`generated/prisma`).
- Uses `@prisma/adapter-pg` + `pg` over TCP in the Node.js runtime (API routes run in Node, not Edge).
- `DATABASE_URL` (pooled) powers runtime queries; `DIRECT_URL` (direct) powers migrations via `prisma.config.ts`.
- `serverExternalPackages` in `next.config.ts` keeps native `pg` drivers external to Turbopack.
- Prisma client is a `globalThis` singleton to avoid connection exhaustion on serverless cold starts.

### 7. Auth without an external provider
DummyJSON login is implemented locally against `data/users.json`. Sessions use a signed HMAC-SHA256 cookie (`httpOnly`, `SameSite=Lax`, `secure` in production) via Node's built-in `crypto`, avoiding extra dependencies. Logged-in users see orders matched by `userId`, profile phone, or current `guestTokenHash` — so orders placed as a guest before signing in still appear.

### 8. Slow-network caching policy (PWA)

| Data | Strategy | Why |
| --- | --- | --- |
| Images | CacheFirst, 30 days | Biggest byte cost; immutable |
| `/api/catalog/*` | StaleWhileRevalidate, 5 min | Fast first paint; harmless if slightly stale |
| `/api/slots` | NetworkFirst, 3s timeout fallback | Capacity changes; server validates again on submit |
| `/api/orders`, `/api/coupons`, `/api/auth` | NetworkOnly | Never cache money or session state |
| Page navigations | NetworkFirst, 4s timeout → `/offline` | Graceful offline fallback |

### 9. Checkout under one minute
Single-page checkout (no multi-step wizard), default earliest slot auto-selected, sticky total + CTA, pre-filled address for logged-in users, one-tap demo login, and no payment redirect (COD).

---

## What I'd Improve With More Time

1. **Real payment integration** — bKash / Nagad / SSLCommerz flow with saved order recovery before redirect and webhook reconciliation.
2. **Guest-to-account order claiming** — OTP phone verification on login to permanently attach historical guest orders to a user account.
3. **Automatic slot replenishment** — scheduled cron job (Vercel Cron) to seed `slot_capacity` rows 7 days ahead and prune old idempotency keys.
4. **Route-level rate limiting** — protect `/api/auth/login`, `/api/coupons/validate`, and `/api/orders` against brute force and slot-hoarding scripts (e.g., Upstash Redis).
5. **Price/stock alerts in UI** — richer diff view when `PRICE_CHANGED` or `OUT_OF_STOCK` is returned at submit, with one-tap cart reconciliation instead of a generic error banner.
6. **Image assets & local placeholders** — replace fallback emoji blocks with real optimized WebP product photos, plus `next/image` blur placeholders.
7. **End-to-end tests** — Playwright suite on throttled mobile profile covering: offline during submit, slot-full mid-checkout recovery, coupon below minimum, and duplicate-submit idempotency.
8. **Order status management** — admin/courier view or webhook to transition `PLACED` → `CONFIRMED` → `OUT_FOR_DELIVERY` → `DELIVERED`, plus SMS/WhatsApp notifications.
9. **Dark mode polish** — theme tokens exist in `globals.css`; wire a theme toggle and audit contrast across all screens.
10. **Analytics & RUM** — track checkout funnel events (`checkout_started`, `slot_selected`, `order_submit_error` by code) and real-device Core Web Vitals on low-end Android.