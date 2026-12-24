# Architecture

One Nuxt 4 app on one Cloudflare Worker, holding storefront, admin and API. Split it only when there is a measured reason to.

```text
Browser / PWA
     |
Cloudflare Worker (Nuxt + server routes)
     |-- Hyperdrive --> Neon Postgres
     |-- R2 ----------> product images
     |-- Queues ------> email, stock alerts, reconciliation
     '-- Paystack / Flutterwave / Stripe
```

## Folder structure

```text
app/
  assets/css/          design tokens
  components/          base/ product/ cart/ checkout/ admin/
  composables/         shared client logic
  layouts/
  middleware/          UI redirects only, never the security boundary
  pages/
server/
  api/                 thin handlers: validate, authorise, call a service
    webhooks/
  services/            business rules: pricing, orders, stock
  repositories/        all database queries
  payments/            one shared interface, one adapter per provider
  database/            schema and migrations
  utils/
shared/                schemas and types used by both sides
tests/                 unit/ integration/ e2e/
```

Calls go one way: `api -> services -> repositories`. Handlers contain no SQL and services know nothing about HTTP.

## Database

- Connect with `pg` through Hyperdrive, not the Neon serverless driver. Workers need the `nodejs_compat` flag.
- Create the client per request, never globally.
- Use two Hyperdrive bindings, because Hyperdrive caches reads by default:

| Binding | Caching | Use |
| --- | --- | --- |
| `DB_CACHED` | On | Catalogue and content |
| `DB_FRESH` | Off | Stock, orders, payments, sessions, admin |

### Core tables

| Table | Notes |
| --- | --- |
| `products`, `variants` | A variant holds SKU, price and stock |
| `orders`, `order_items` | Items snapshot name and price at purchase |
| `payments` | Provider, reference, amount, currency, status |
| `webhook_events` | Unique on provider and event ID |
| `stock_movements` | Append-only log of every stock change |
| `watch_units` | Serial number, owner, warranty dates |
| `audit_log` | Admin actions |

Money is stored as an integer in the smallest unit with its currency beside it.

## Payments

| Customer | Provider |
| --- | --- |
| Nigeria | Paystack, with Flutterwave as fallback |
| International | Stripe |

1. The browser sends variant IDs and quantities only.
2. The server prices the cart and creates a pending order with a unique reference.
3. The customer pays with the provider.
4. A webhook arrives. Verify its signature against the raw body.
5. Match status, amount, currency and reference to the stored order.
6. In one transaction, record the event, mark the order paid and reduce stock.
7. Queue the emails.

The redirect back to the site never proves payment. Stock is reduced with a conditional update (`where stock >= quantity`). If a paid order can no longer be filled, flag it for refund and alert an admin. A scheduled job re-checks old pending orders with the provider.

## Security

- Better Auth sessions in secure, HTTP-only cookies; two-factor for admins
- Role and ownership checks on the server for every order, address and admin route
- Schema validation on all input
- Rate limits on login, password reset, checkout and coupons
- Content Security Policy and standard security headers
- Secrets in Worker secrets only. **This repository is public.**
- Card details never touch this app

## PWA

- Installable, with an offline page and recently viewed watches
- Cache static assets and catalogue pages
- Never cache cart, checkout, account, admin, order or payment responses

## Performance targets

LCP under 2.5s, INP under 200ms and CLS under 0.1 on a mid-range Android over slow mobile data.

## Tests required before launch

Successful, failed and abandoned payment; duplicate webhook; forged signature; altered amount; two buyers for the last watch; refund; one customer opening another's order.
