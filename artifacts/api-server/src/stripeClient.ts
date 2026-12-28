import Stripe from "stripe";
import { StripeSync } from "stripe-replit-sync";
import { ReplitConnectors } from "@replit/connectors-sdk";

export class StripeModeError extends Error {}

export function assertStripeMode(key: string, production: boolean): void {
  const prefix = production ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/;
  if (!prefix.test(key))
    throw new StripeModeError(production ? "Live Stripe account required" : "Sandbox Stripe account required");
}

/**
 * Published servers use only a direct live secret. Preview uses the sandbox connector.
 * Not cached -- tokens can rotate, so fetch fresh each time.
 */
async function getStripeCredentials(): Promise<{ secretKey: string; webhookSecret?: string }> {
  if (process.env.REPLIT_DEPLOYMENT === "1") {
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    assertStripeMode(secretKey, true);
    return { secretKey, webhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() };
  }
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;

  if (!hostname) {
    throw new Error(
      "Missing Replit environment variables. " +
        "Ensure the Stripe integration is connected via the Integrations tab.",
    );
  }

  // The SDK mints a short-lived token scoped to Replit Connectors, in development and when published.
  const headers = await new ReplitConnectors().getProxyHeaders("stripe");

  const resp = await fetch(
    `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=stripe`,
    {
      headers,
      signal: AbortSignal.timeout(10_000),
    },
  );

  if (!resp.ok) {
    throw new Error(`Failed to fetch Stripe credentials: ${resp.status} ${resp.statusText}`);
  }

  const data = (await resp.json()) as {
    items?: { settings?: { secret?: string; secret_key?: string; webhook_secret?: string } }[];
  };
  const settings = data.items?.[0]?.settings;

  const secretKey = settings?.secret ?? settings?.secret_key;
  if (!secretKey) {
    throw new Error(
      "Stripe integration not connected or missing secret key. " +
        "Connect Stripe via the Integrations tab first.",
    );
  }

  assertStripeMode(secretKey, false);
  return {
    secretKey,
    webhookSecret: settings?.webhook_secret,
  };
}

/**
 * Returns a fresh authenticated Stripe client.
 * Not cached -- fetches credentials on every call so rotated keys are picked up.
 */
export async function getUncachableStripeClient(): Promise<Stripe> {
  const { secretKey } = await getStripeCredentials();
  return new Stripe(secretKey);
}

/**
 * Returns a fresh StripeSync instance for webhook processing and data sync.
 * Not cached -- fetches credentials on every call so rotated keys are picked up.
 */
export async function getStripeSync(): Promise<StripeSync> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  const { secretKey, webhookSecret } = await getStripeCredentials();
  if (process.env.REPLIT_DEPLOYMENT === "1" && !webhookSecret) {
    throw Error("Live webhook signing secret required for Stripe sync");
  }
  return new StripeSync({
    poolConfig: { connectionString: databaseUrl, idleTimeoutMillis: 1000 },
    stripeSecretKey: secretKey,
    stripeWebhookSecret: webhookSecret ?? "",
  });
}
