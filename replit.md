# Turtledove Labs — turtledovelabs.com

Marketing site for Turtledove Labs: custom AI models and agent systems deployed inside the client's own infrastructure. React/Vite app in `artifacts/ai-company`. Production on Replit is served by `artifacts/ai-company/server.mjs` (compression, cache headers, security headers, route HTML, HTTP 404). GitHub Pages still publishes the static `dist/public` build from `main`.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000 locally; Replit production uses 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run test` — Stripe checkout, validation, and webhook signature tests
- `pnpm run build` — typecheck + build all packages
- Stripe Checkout env vars and webhook setup: see `STRIPE_SETUP.md`
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- Site: `artifacts/ai-company` — pages in `src/pages`, home sections in `src/components/sections`
- Contact email and mailto builder: `src/lib/contact.ts`; every CTA opens the shared modal via `useContact()` (`src/components/contact-provider.tsx`)
- Marketplace checkout: pricing UI in `src/components/marketplace-pricing.tsx`; Stripe routes in `artifacts/api-server/src/routes/stripe.ts`. Replit sends `/api` to the API server. Vite and `server.mjs` proxy `/api` when the site is served on its own.
- Brand: `src/assets/logo.svg` and `public/favicon.svg` come from the logo set in the `jpkoshy/Biz-AI-Content` repo (`turtledovelabs-logo/`)
- SEO: `src/data/page-meta.json` is the source for titles and descriptions. `scripts/prerender-meta.mjs` writes per-route HTML after the Vite build. Client updates the same tags in `src/lib/page-meta.ts`.

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The contact form hands off to the visitor's email client (pre-filled mailto); there is no backend submission.
- Marketplace Subscribe now calls `/api/stripe/checkout`. GitHub Pages is static-only, so checkout requires the Replit API (or a local API server). Stripe Tax is off until registrations are added.
- Replit static hosting cannot set cache or security headers, compress responses, or return HTTP 404 for unknown paths. Keep production on `server.mjs`.
- `trackEvent` calls Umami, but no Umami script is loaded in `index.html` yet, so events are currently dropped.
- Add new routes to `public/sitemap.xml`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
