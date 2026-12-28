import type Stripe from "stripe";
import { runMigrations } from "stripe-replit-sync";
import { getStripeSync } from "../stripeClient";
import { resolveBaseUrl } from "./checkout";
import { logger } from "../lib/logger";

let startup: Promise<void> | undefined;
export function initializeStripe() {
  if (!startup)
    startup = syncCatalog().catch((err) => {
      startup = undefined;
      throw err;
    });
  return startup;
}
async function syncCatalog() {
  // Never create managed webhooks or run connector migrations on a direct live account.
  if (process.env.REPLIT_DEPLOYMENT === "1") return;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !process.env.REPLIT_CONNECTORS_HOSTNAME) return;
  await runMigrations({ databaseUrl });
  const sync = await getStripeSync();
  await sync.findOrCreateManagedWebhook(`${resolveBaseUrl()}/api/stripe/webhook`);
  await sync.syncBackfill({ object: "price" });
  logger.info("Stripe catalog sync complete");
  void sync.syncBackfill({ object: "all" }).catch(() => logger.error("Stripe backfill failed"));
}

// A verified return can arrive before Stripe delivers the corresponding event.
export async function reconcileCheckout(session: Stripe.Checkout.Session) {
  const sync = await getStripeSync();
  for (const reference of [session.customer, session.subscription, session.id]) {
    const id = typeof reference === "string" ? reference : reference?.id;
    if (id) await sync.syncSingleEntity(id);
  }
}
