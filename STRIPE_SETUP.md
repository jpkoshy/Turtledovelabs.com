# Stripe Checkout setup

Marketplace subscriptions on turtledovelabs.com use Stripe Checkout (hosted), a one-time setup fee on monthly Standard and Plus, a 10% multi-agent coupon, signed webhooks, and the Stripe Billing Portal.

The Express API in `artifacts/api-server` owns `/api/stripe/*`. In development, Vite proxies `/api` to that server. In production on Replit, `/api` is routed to the API service. If you run `artifacts/ai-company/server.mjs` on its own, it reverse-proxies `/api/*` to `API_PROXY_TARGET` (default `http://127.0.0.1:8080`).

GitHub Pages publishes a static build only, so Subscribe now needs the API server.

## Environment variables

Copy `.env.example` and set these on the **API server**. Never commit secret values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Yes | Secret or restricted API key (`rk_test_…` / `rk_live_…`). Prefer a restricted key with Checkout, Customers, Subscriptions, Billing Portal, and webhook read access. |
| `STRIPE_WEBHOOK_SECRET` | Yes for webhooks | Signing secret (`whsec_…`) for `POST /api/stripe/webhook`. |
| `STRIPE_PRICE_STARTER_MONTHLY` | Yes | Starter monthly Price ID (CA$69). |
| `STRIPE_PRICE_STARTER_ANNUAL` | Yes | Starter annual Price ID (CA$690). |
| `STRIPE_PRICE_STANDARD_MONTHLY` | Yes | Standard monthly Price ID (CA$149). |
| `STRIPE_PRICE_STANDARD_ANNUAL` | Yes | Standard annual Price ID (CA$1,490). |
| `STRIPE_PRICE_PLUS_MONTHLY` | Yes | Plus monthly Price ID (CA$249). |
| `STRIPE_PRICE_PLUS_ANNUAL` | Yes | Plus annual Price ID (CA$2,490). |
| `STRIPE_PRICE_SETUP_FEE` | Yes for monthly Standard/Plus | One-time CA$250 setup Price ID. |
| `STRIPE_COUPON_MULTI_AGENT` | Recommended | Coupon ID for 10% off when quantity is 3 or more. |
| `APP_BASE_URL` | Optional | Public origin, for example `https://www.turtledovelabs.com`. If omitted, the API uses the request `Origin` or `Host`. |

If checkout Price IDs or `STRIPE_SECRET_KEY` are missing, `POST /api/stripe/checkout` returns **503**.

Stripe Tax / `automatic_tax` is intentionally **off**. Prices exclude GST/HST until tax collection is enabled later. If you later charge customers in other provinces or countries, review [Stripe Tax](https://docs.stripe.com/tax) and add registrations before turning automatic tax on.

## Catalog

Create one Product per tier (Starter, Standard, Plus) plus a Setup product. Attach monthly and annual recurring Prices to each tier Product. Keep the setup Price one-time.

Suggested amounts in CAD:

- Starter: 6900 monthly, 69000 annual, no setup fee
- Standard: 14900 monthly, 149000 annual, setup 25000
- Plus: 24900 monthly, 249000 annual, setup 25000

Create a coupon with `percent_off: 10` and `duration: forever`, then put its ID in `STRIPE_COUPON_MULTI_AGENT`.

Checkout rules implemented by the API:

- `mode: subscription` with the matching tier/interval Price and `quantity`
- Monthly Standard or Plus adds the setup Price with `quantity: 1`
- Annual plans and Starter omit the setup fee
- Quantity 3 or more applies `discounts: [{ coupon }]` and does **not** set `allow_promotion_codes`
- Quantity under 3 sets `allow_promotion_codes: true`
- Success URL: `/marketplace/checkout/success?session_id={CHECKOUT_SESSION_ID}`
- Cancel URL: `/marketplace#pricing`

## Test and live switching

Use a Stripe **sandbox** (or test mode) while developing:

1. Put sandbox Price IDs, coupon ID, `sk_test_` / `rk_test_` key, and the sandbox webhook secret in the API environment.
2. Pay with Stripe test cards such as `ACCT-000015`.
3. For live, create the same Products, Prices, and coupon in live mode, then replace every `STRIPE_*` value with the live IDs and a live restricted key. Restart the API after changing env vars.

Do not mix test Price IDs with a live secret key.

## Webhooks

Endpoint: `POST /api/stripe/webhook`

The API mounts this route with `express.raw({ type: 'application/json' })` **before** the JSON body parser so `stripe.webhooks.constructEvent` can verify the signature.

Subscribe the endpoint to:

- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

Local forwarding:

```bash
stripe listen --forward-to localhost:8080/api/stripe/webhook
```

Copy the printed `whsec_…` value into `STRIPE_WEBHOOK_SECRET`.

In the Dashboard, set the live endpoint to `https://www.turtledovelabs.com/api/stripe/webhook` (or the Replit deployment URL that serves `/api`).

The handler verifies the signature, logs the event, and returns `{ "received": true }`. Fulfillment is driven by these webhooks, not by the success page.

## Billing Portal

Enable the Customer Portal in the Stripe Dashboard (subscription cancel, payment method update, invoice history). The confirmation page calls `POST /api/stripe/portal` with the Checkout Session ID; the API looks up the Session customer and returns a portal URL with `return_url` pointing at `/marketplace`.

## Local run

```bash
# API (from repo root)
PORT=8080 pnpm --filter @workspace/api-server run dev

# Site
PORT=19776 BASE_PATH=/ pnpm --filter @workspace/ai-company run dev
```

Vite proxies `/api` to `http://127.0.0.1:8080` unless `API_PROXY_TARGET` is set.

## Production checklist

- Restricted live key and live Price/coupon IDs on the API service
- `APP_BASE_URL=https://www.turtledovelabs.com`
- Webhook endpoint and `STRIPE_WEBHOOK_SECRET`
- Customer Portal enabled
- Confirm `server.mjs` CSP allows Stripe Checkout redirects and that `/api/stripe/*` reaches the API
