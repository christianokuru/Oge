# Ogè

Wrist watch store. Read `docs/architecture.md` before backend work and `design.md` before UI work.

- Do not build UI until `design.md` is marked approved.
- This repo is public: no secrets, customer data, supplier details or margins.
- `api -> services -> repositories`. No SQL in handlers.
- Never trust prices, totals or payment status from the browser.
- Money is an integer in the smallest unit, with a currency.
- Use `DB_FRESH` for stock, orders, payments and sessions.
- Colours, fonts, radii and spacing come from tokens.
- Mobile first at 360px. Never invent reviews, scarcity or customer counts.
- Check current docs before using Nuxt UI, Better Auth or payment APIs.
