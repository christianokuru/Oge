# Architecture

One Nuxt 4 app on one Cloudflare Worker, holding storefront, admin and API. Split it only when there is a measured reason to.

```text
Browser / PWA
     |
Cloudflare Worker (Nuxt + server routes)
     |-- Hyperdrive --> Neon Postgres
     |-- R2 ----------> photos uploaded in the admin
     |-- KV ----------> catalogue pages and product data, kept for a day
     |-- Stripe ------> hosted checkout and webhooks
     '-- Resend ------> order emails
```

## Folder structure

```text
app/
  assets/css/main.css  design tokens
  components/          shell/ product/ home/ bag/ checkout/ account/ admin/
  composables/         shared client logic
  middleware/          UI redirects only, never the security boundary
  pages/
  utils/
server/
  api/                 thin handlers: validate, authorise, call a service
  services/            business rules and their queries
  database/            schema, migrations, sample catalogue
  utils/               database, auth and Stripe clients
shared/                types, schemas and commercial rules used by both sides
tests/                 unit/ integration/
```

Calls go one way: `api -> services`. There is no repository layer: Drizzle is already typed, so wrapping each query again would add files without adding safety. Files stay under 200 lines, enforced by ESLint.

## Database

- `pg` through Hyperdrive, not the Neon serverless driver, with the `nodejs_compat` flag
- One connection per request, opened on first use and closed after the response
- One Hyperdrive binding with **query caching disabled**. Stock, orders and sessions must be fresh, and catalogue pages and product data are cached in KV for a day instead, so browsing does not wake the database. Checkout always reads stock and prices from the database

### Core tables

| Table | Notes |
| --- | --- |
| `products` | One row per colour; colours share a `family` |
| `orders`, `order_items` | Items copy name, image and price at purchase |
| `webhook_events` | Stripe event ID as primary key |
| `subscribers` | News list and restock requests |
| `user`, `session`, `account`, `verification`, `rate_limit` | Better Auth |

Money is stored as an integer in the smallest unit with its currency beside it.

## Payments

Stripe hosted Checkout. It handles cards, Apple Pay, Google Pay and 3-D Secure, and card details never reach this app.

1. The browser sends slugs, quantities, engraving text and the delivery address. Never prices.
2. The server prices the bag and creates a `pending` order.
3. The customer pays on Stripe.
4. A webhook arrives. Its signature is verified against the raw body.
5. Status, amount, currency and order are matched to the stored order.
6. In one transaction: record the event, mark the order paid, reduce stock.
7. The confirmation email goes out after the transaction commits.

The redirect back to the site never proves payment. Stock is reduced with a conditional update (`where stock >= quantity`). If the last watch went to someone else first, the order becomes `refund_due` for an admin to refund.

## Security

- Better Auth sessions in secure, HTTP-only cookies
- Role and ownership checks on the server for every order, address and admin route
- Schema validation on all input
- Rate limits on login, checkout and sign-up forms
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
