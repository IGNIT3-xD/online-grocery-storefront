# Dhaka Grocery Delivery — MVP Plan

**Status:** Draft for client review
**Owner:** Md Imran Ali
**Version:** 0.2
**Last updated:** [Date]
**Review date:** [Date]
---

## 1. Problem

We are launching online grocery delivery in Dhaka. Most customers order from
their phones, often on slow or intermittent connections. The old site lost
customers at checkout.

We need a mobile-first storefront where a customer can find products quickly,
build a basket, pick a delivery slot, and place an order in under a minute —
without losing their work when the network drops.

## 2. Goals

1. A customer on a throttled mobile connection can find a product and add it
   to the cart in under 15 seconds.
2. A customer can go from cart to confirmed order in under 60 seconds
   (p50, throttled 4G, low-end Android).
3. Every business rule in the brief is enforced server-side and is visible
   to the customer *before* they tap "Place order".
4. A dropped connection, a full slot, or a rejected coupon never loses the
   cart, address, or slot selection.
5. No duplicate orders and no oversold slots under concurrent submits.  

## 3. Non-goals (MVP)

- Real payment integration (bKash / Nagad / card). MVP is **cash on delivery**.
- Live inventory sync. Stock is checked at order time against the catalogue.
- Multi-city delivery. Dhaka only.
- Admin UI for coupons and slots. Seed data + SQL for the MVP.
- Native apps. PWA only.
- SMS / push notifications. Order confirmation is on-screen + My Orders.
- Product recommendations, ratings, reviews.

## 4. Assumptions (correct if wrong)

| # | Assumption | Impact if wrong |
|---|---|---|
| A1 | Payment is COD only for MVP | Adds a payment slice + redirect recovery work |
| A2 | Guest checkout is allowed; login is required only for My Orders | Forces account creation and hurts conversion |
| A3 | Currency fixed at **1 USD = ৳125**, rounded to whole taka, stored as integer taka | Trivial to change (env var) |
| A4 | "Free delivery above ৳1500" is **inclusive** (৳1500 is free) | One-line change in the rules table |
| A5 | Delivery fee below threshold is **৳60** | One-line change |
| A6 | Coupon is applied **before** the minimum-order and free-delivery checks | Changes which carts are blocked |
| A7 | One coupon per order; no stacking | Stacking adds ordering + cap rules |
| A8 | Slot windows are **2 hours**, delivery hours **10:00–22:00**, capacity **20 orders per window** | Capacity is config; window length is a rule change |
| A9 | "Earliest slot is 2 hours from now" means the slot **start** is ≥ now + 2h | Boundary logic changes |
| A10 | Catalogue is a curated set of DummyJSON categories (grocery-relevant only) | Showing all of DummyJSON breaks the storefront feel |

## 5. Rules table (needs sign-off)

This is the contract. Code and tests follow this table. If a row is wrong,
the code is wrong.

| ID | Rule | Definition | Customer-visible behaviour |
|---|---|---|---|
| R1 | Currency | Display BDT, ৳ symbol, integer taka. Source prices are USD from DummyJSON, converted at ৳125 and rounded. | All prices show in ৳ |
| R2 | Minimum order | Discounted merchandise subtotal must be **≥ ৳500**. Delivery fee does not count toward the minimum. | CTA disabled with shortfall: "Add ৳50 more to order" |
| R3 | Delivery fee | **৳60** if discounted merchandise subtotal **< ৳1500**; **free** if **≥ ৳1500**. | Fee line in summary updates live |
| R4 | Coupon application order | `subtotal → coupon discount → discounted subtotal → min-order check → delivery fee → total` | Summary shows each line |
| R5 | Coupon drops cart below minimum | Order is **blocked**. Coupon is **not** auto-removed. | "This coupon takes your basket to ৳450. Add ৳50 or remove the coupon." |
| R6 | Coupon removes free delivery | Delivery fee is re-applied. Coupon response includes net saving. | "This coupon saves ৳100 but adds ৳60 delivery — net saving ৳40." |
| R7 | Coupon stacking | One coupon per order. | Second coupon replaces the first after confirmation |
| R8 | Coupon floor | Fixed discount capped at subtotal; total never negative. Free-delivery coupon does not count toward ৳500 minimum. | Discount line never exceeds subtotal |
| R9 | Slot hours | Slots are 2-hour windows between **10:00 and 22:00** Asia/Dhaka. No slot ends after 22:00. | Last slot shown is 20:00–22:00 |
| R10 | Earliest slot | Slot **start** ≥ server now + 2 hours. Computed in Asia/Dhaka. | "Earliest: Today 6–8 PM" |
| R11 | Slot capacity | Each window has a capacity (default 20). Capacity is reserved atomically at order creation. | Full slots are hidden or marked "Full" |
| R12 | Slot fills mid-checkout | Order creation returns `SLOT_FULL`. Cart, address, and coupon are preserved. Next available slots are shown. | "That slot just filled. Pick another:" |
| R13 | Slot expires mid-checkout | Revalidated on checkout mount and on submit. Returns `SLOT_UNAVAILABLE`. | Slot list refreshes, selection cleared |
| R14 | Price change | Server recalculates at order time. If total differs from what the client showed, return `PRICE_CHANGED` with line diffs. | "Prices changed for 2 items — review and place order" |
| R15 | Stock | Line-level check at order time. `qty > stock` returns a line error. | Item flagged, quantity capped, rest of cart intact |
| R16 | Duplicate submit | `Idempotency-Key` generated on checkout mount, reused on retry. Same key + same payload → return existing order. Same key + different payload → `409`. | One order, one confirmation |
| R17 | Auth | Guest checkout allowed. DummyJSON login via BFF sets httpOnly cookie. Login required for My Orders and for prefilling address. | No login wall at checkout |

## 6. Architecture (sketch)

```text
┌─────────────────────────────────────┐
│ Phone (PWA)                         │
│ Next.js App Router                  │
│ TanStack Query + IndexedDB          │
└──────────────────┬──────────────────┘
                   │ HTTPS (CDN edge)
                   ▼
┌─────────────────────────────────────┐
│ BFF (Next route handlers for now)│
│ ├─ /auth    → DummyJSON             │
│ ├─ /catalog → DummyJSON             │
│ ├─ /slots   → Prisma → Neon         │
│ ├─ /coupons → Prisma → Neon         │
│ └─ /orders  → Prisma → Neon         │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│ Neon Postgres                       │
│ (pooled at runtime,                 │
│  direct for migrations)             │
│ orders / coupons / slots /          │
│ idempotency                         │
└─────────────────────────────────────┘
```


**Why a BFF:** the phone never talks to DummyJSON directly. The BFF converts
USD → BDT, trims payloads, hides the auth token in an httpOnly cookie, and
owns every money rule. DummyJSON is behind a `CatalogProvider` interface so
it can be swapped for a real catalogue later.

**Stack:** Next.js + TypeScript + Tailwind, TanStack Query, Zustand/IndexedDB
cart, Serwist PWA. **Prisma 7** with the **Neon driver adapter**
(`@prisma/adapter-neon`) for the data layer. Neon Postgres for state.
Deploy API in Singapore; static assets and images on CDN.

**No Redis at MVP.** TanStack Query and the browser cache cover catalogue
and slot caching. Add Redis only when you need distributed rate limiting or
a shared cache across instances.

## 7. Data model (minimum)

- `Order` — id, userId?, guestTokenHash?, phone, address JSON, slotStart,
  slotEnd, items JSON snapshot, subtotal, discount, deliveryFee, total,
  couponCode?, status, idempotencyKey UNIQUE, createdAt
- `Coupon` — code (PK), type (fixed | percent | free_delivery), value,
  minSubtotal, maxDiscount, startsAt, endsAt, usageLimit, perUserLimit, active
- `CouponRedemption` — couponCode, orderId, userId?, createdAt
- `SlotCapacity` — slotStart (PK), slotEnd, capacity, bookedCount
- `IdempotencyKey` — key (PK), scope, response JSON, expiresAt

Schema lives in `prisma/schema.prisma`. Generated client output path is
configured in the same file (Prisma 7 uses the new `prisma-client` generator,
not `prisma-client-js` — see §7.1).

### Slot capacity transaction

The one transaction that must be correct. Prisma's `where` clauses compare a
column to a *value*, not to another column, so the conditional update is
expressed as raw SQL inside a Prisma interactive transaction. This is the
same pattern regardless of ORM — the SQL is the contract:

```ts
import { prisma } from '@/lib/prisma';

export class SlotFullError extends Error {}

export async function reserveSlotAndCreateOrder(
  slotStart: Date,
  orderData: Prisma.OrderCreateInput,
) {
  return prisma.$transaction(async (tx) => {
    // Atomic conditional increment. Returns 0 rows if the slot is full.
    const updated = await tx.$queryRaw<Array<{ slot_start: Date }>>`
      UPDATE "SlotCapacity"
      SET "bookedCount" = "bookedCount" + 1
      WHERE "slotStart" = ${slotStart}
        AND "bookedCount" < "capacity"
      RETURNING "slotStart"
    `;

    if (updated.length === 0) {
      throw new SlotFullError();
    }

    // Coupon redemption and order insert happen in the same transaction,
    // so a failed slot reservation rolls back the coupon.
    return tx.order.create({ data: orderData });
  });
}
```

## 8. API surface
```
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me

GET  /api/catalog/categories
GET  /api/catalog/products?q=&category=&cursor=&limit=20
GET  /api/catalog/products/:id

GET  /api/slots?date=YYYY-MM-DD
POST /api/coupons/validate
POST /api/orders          (Idempotency-Key header required)
GET  /api/orders
GET  /api/orders/:id
```
## 9. Caching and slow-network policy
Principle: cache what is expensive and non-transactional; never cache what
can cause oversell or wrong money.

| Data | Strategy | TTL | Notes |
| --- | --- | --- | --- |
| App shell, JS/CSS, fonts | Cache-first, hashed assets | 1 year | Repeat visits open instantly |
| Product images | Cache-first, CDN resize, WebP/AVIF, lazy below fold | 30 days | Biggest byte cost |
| Categories | Stale-while-revalidate | 1 hour | Small, rarely changes |
| Product list/detail | SWR, keep old data while refreshing | 5 minutes | Instant first paint |
| Search results | SWR per query, 300ms debounce, cancel in-flight | 5 minutes | Repeat searches common |
| Cart | IndexedDB, versioned | Until cleared | Survives drops and tab close |
| Slots | Network-first, fallback 10 min with warning | Short | Server validates anyway |
| Coupon validation | Network-only | None | Money |
| Order creation | Network-only, idempotent retry | None | Money / state |
| My Orders | Network-first, show cached, revalidate | 30 seconds | Fast repeat view |
---------

Other slow-network behaviour:

Skeleton cards, not spinners. Keep the old list visible during refresh.

Optimistic add-to-cart with rollback on failure.

Retry once automatically on timeout, then inline "Slow connection — retry".

Disable submit after one tap; label changes to "Placing order…".

Save checkout draft to IndexedDB before submit.

Do not queue and auto-submit orders offline. Retry on user action
with the same idempotency key.

Respect navigator.connection.saveData: skip prefetch, lower image quality.

PWA app shell so repeat visits don't re-download the storefront.

## 11. Slice plan
Vertical slices. Each is demoable on a phone at the end. Each can be cut or
shrunk if time gets tight.

| # | Slice | Includes | Demo | Size |
| --- | --- | --- | --- | --- |
| 1 | Catalogue + cart | Category chips, search, product cards, quick-add, BDT formatting, IndexedDB cart | Browse on 3G, reload, cart persists | M |
| 2 | Rules engine + pricing | Pure functions, table tests, cart totals with min-order and free-delivery state; Prisma schema + first migration | Cart at ৳499/৳500/৳1499/৳1500 shows correct state | M |
| 3 | Slots | Slot API, capacity transaction, picker, earliest-2h logic | Boundary times 19:59 / 20:00 / 21:59 show correct slots | M |
| 4 | Checkout + orders | One-page checkout, coupon validation, idempotent submit, confirmation | Full order on throttled 3G in < 60s | L |
| 5 | My Orders + auth | DummyJSON login via BFF cookie, guest orders, order history, reorder | Guest order + logged-in history | M |
| 6 | Hardening | PWA cache rules, image sizes, bundle budget, RUM, a11y | Budgets met, runbook written | S |

Critical path: slices 2 and 4. They carry the brief's business rules.
Slice 3 carries the only real concurrency problem.

Migration cadence: each slice that touches schema ships with its own
prisma migrate file. No manual db push in shared environments.

## 12. Test plan (summary)
Pricing / coupon table tests (R1–R8):

৳499 blocks; ৳500 passes; ৳1499 charges ৳60; ৳1500 is free.

৳550 cart + ৳100 coupon → ৳450 → blocked with ৳50 shortfall.

৳1550 cart + ৳100 coupon → ৳1450 → delivery fee re-applied.

Free-delivery coupon on a ৳450 cart → still blocked (doesn't count to min).

Expired coupon, usage-limit reached, per-user limit reached.

Fixed discount larger than subtotal → total floors at ৳0, never negative.

Slot tests (R9–R13):

now + 1h59 → slot not eligible; now + 2h → eligible.

Last slot ends at 22:00; no slot offered after 22:00.

Full slot hidden or marked; race test: 50 parallel orders for the last
seat → exactly one succeeds.

Order tests (R14–R17):

Same idempotency key twice → one order.

Timeout + retry with same key → one order.

Same key, different payload → 409.

Price changed between cart and submit → PRICE_CHANGED with diffs.

Stock drop → line error, rest of cart intact.

Guest checkout succeeds; My Orders requires login.

Playwright (mobile profile, throttled):

Offline during submit → recover to one order.

Slot full → cart, address, coupon preserved.

Coupon rejected → shortfall shown inline.

Session expiry mid-checkout → inline login, resume.