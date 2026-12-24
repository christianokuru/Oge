# Ogè

*Oge* means **time** in Igbo and **fashion** in Yoruba. Ogè is a wrist watch shop from Lagos that sells worldwide.

Preview: https://oge.okuruchristian.workers.dev (sample products, checkout closed)

| Doc | What it covers |
| --- | --- |
| [design.md](design.md) | How it looks and why |
| [docs/architecture.md](docs/architecture.md) | Stack, folders, data model, payments, security, scaling |
| [CLAUDE.md](CLAUDE.md) | Rules for anyone, or any AI, writing code here |

**Stack:** Nuxt 4, Nuxt UI, Tailwind, Better Auth, Drizzle, Neon Postgres through Hyperdrive, Cloudflare Workers, Stripe Checkout, Resend.

## Run it

Needs Node 22, pnpm and Postgres.

```bash
pnpm install
cp .env.example .env   # fill in DATABASE_URL and NUXT_BETTER_AUTH_SECRET
pnpm db:migrate && pnpm db:seed
pnpm dev
```

`pnpm lint`, `pnpm typecheck` and `pnpm test` must pass before a push. Tests use the `oge_test` database set in `vitest.config.ts` and empty it as they go.

To manage orders and products, sign up in the shop, then follow the two steps in `server/database/make-admin.ts` and open `/admin`.

## Open for orders

1. Create the Hyperdrive config, then uncomment its line in `wrangler.jsonc` and remove `placement`:
   `wrangler hyperdrive create oge --connection-string=... --caching-disabled`
2. Add a Stripe webhook to `/api/webhooks/stripe` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` and `charge.refunded`.
3. Set each secret with `wrangler secret put`: `NUXT_BETTER_AUTH_SECRET`, `NUXT_STRIPE_SECRET_KEY`, `NUXT_STRIPE_WEBHOOK_SECRET`, `NUXT_RESEND_API_KEY`. Add `NUXT_EMAIL_FROM` and a WhatsApp number or support email to `vars`.
4. Replace the sample products, photos, prices and stock. Have the policies in `/legal` and `/help` checked.
5. Pay for a test order from start to finish with Stripe test keys, including a refund.
6. Set `NUXT_PUBLIC_STORE_OPEN` to `"true"` and run `pnpm run deploy`. This also lets search engines in.

## Rights

© Ogè. All rights reserved. The code is publicly visible but not licensed for reuse. Photo credits: [public/images/CREDITS.md](public/images/CREDITS.md).
