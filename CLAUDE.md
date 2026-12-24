# Ogè

Wrist watch store. Nuxt 4, Nuxt UI 4, Tailwind 4, Drizzle, Neon through Hyperdrive, Cloudflare Workers, Stripe. Read `docs/architecture.md` before backend work and `design.md` before UI work.

## Code

- `api -> services`. Handlers validate, authorise and call a service. No other layers.
- No file over 200 lines (ESLint enforces it). Split by responsibility, not by line count.
- No abstraction until there are two real uses. No wrappers around a single call.
- Comments explain why, never what. Delete dead code.
- Types come from `shared/types`, validation from `shared/schemas`, commercial rules from `shared/utils/store.ts`.

## Money and safety

- This repo is public: no secrets, customer data, supplier details or margins.
- Never trust prices, totals or payment status from the browser.
- Money is an integer in the smallest unit, with a currency.

## Design

- Colours, fonts and display sizes come from the tokens in `main.css`.
- Mobile first at 360px. Tap targets 44px. Body and inputs 16px or larger.
- Square corners, no card shadows, no icon-title-text trios, no small uppercase labels.
- Never invent reviews, scarcity, awards or customer counts.

## Commands

`pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:seed`
