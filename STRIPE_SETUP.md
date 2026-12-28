# Marketplace billing on Replit

Use the Stripe sandbox in development. The sandbox connector is only used in development. Never put secret keys in Vite or source files. Checkout reads and validates prices and discounts directly from Stripe. PostgreSQL is required for webhook synchronization, not for checkout, confirmation or the billing portal. Replit routes `/api` to Express directly; Vite and the website Node server do not proxy requests. Open the preview in a separate tab for the external checkout redirect.

## Development

1. Connect a sandbox Stripe account and provision development PostgreSQL. Run `pnpm install --frozen-lockfile`.
2. Run `pnpm --filter @workspace/scripts exec tsx src/seed-stripe.ts` once per new sandbox. It refuses live mode. It sets up CAD prices, the restricted coupon and a billing portal configuration if none exists.
3. Start the API and website workflows. With a database, startup runs Stripe sync migrations, configures the managed `/api/stripe/webhook` and syncs prices and account data. The webhook must be reachable by Stripe; a private preview may restrict incoming deliveries. Check delivery status before relying on webhook-driven updates.
4. Run `pnpm test` and `pnpm run typecheck`. At `/marketplace#pricing` check monthly and annual prices. Test only with Stripe sandbox cards. The success page and portal require the original browser cookie within 24 hours. Starting another checkout replaces that cookie. No app user account is created. Subscription fulfillment is by manual follow-up, not automatic provisioning.

## Direct production Stripe account

Set `STRIPE_SECRET_KEY` only in Publishing → Adjust settings → Production app secrets. Use the existing activated live account. Production never falls back to a connector or a sandbox key. No publishable key is needed for the hosted redirect. Enable the live customer portal and ensure the live account allows checkout session creation, expiration and retrieval, price/product and coupon reads, and billing portal session creation.

For 3–20 agents, checkout retrieves coupon `tdl_multi_agent_v1` with `expand: ["applies_to"]`. Stripe omits `applies_to` unless it is expanded, so an unexpanded retrieve cannot prove the coupon is limited to the plan products. If that coupon is missing, the API creates it idempotently as 10% off forever, restricted to the Starter, Standard and Plus products, and never to the one-time setup product. The live key therefore also needs coupon write permission the first time a 3+ checkout runs. If the key cannot read or create the coupon, checkout returns 503 and does not fall back to the undiscounted price. After the coupon exists, later checkouts only need coupon read permission.

Production does not auto-create webhooks. Checkout and billing read Stripe directly. Optional database synchronization needs a prepared Stripe sync schema and `STRIPE_WEBHOOK_SECRET` for the live endpoint; do not configure webhook delivery until these are ready. A missing or invalid catalog blocks checkout rather than changing the quoted total. The quoted 3+ total is 10% off the recurring plan only; the CA$250 setup fee stays undiscounted.

## Catalog and release checks

| Plan | Monthly CAD | Annual CAD |
|---|---:|---:|
| Starter | 69 | 690 |
| Standard | 149 | 1490 |
| Plus | 249 | 2490 |

Price lookup keys: `tdl_{starter,standard,plus}_{month,year}_v1`. One-time CAD 250 `tdl_setup_v1` applies once for monthly Standard and Plus. Coupon `tdl_multi_agent_v1` gives 10% off the recurring products forever for 3–20 agents, excluding setup. Stripe Tax is off. Review tax obligations before live billing.

Before any separately approved release, confirm the live catalog, lookup keys, portal configuration and public HTTPS webhook delivery. The restricted coupon can be created by the first successful 3+ checkout if it is still missing, provided the live key can write coupons. Set `APP_BASE_URL` only to the trusted site origin if overriding the Replit domain. Use separate development and production databases. Do not use the sandbox seed on a live account.
