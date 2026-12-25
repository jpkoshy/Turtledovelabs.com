export const STRIPE_PRICE_ENV = {
  starter: {
    month: "STRIPE_PRICE_STARTER_MONTHLY",
    year: "STRIPE_PRICE_STARTER_ANNUAL",
  },
  standard: {
    month: "STRIPE_PRICE_STANDARD_MONTHLY",
    year: "STRIPE_PRICE_STANDARD_ANNUAL",
  },
  plus: {
    month: "STRIPE_PRICE_PLUS_MONTHLY",
    year: "STRIPE_PRICE_PLUS_ANNUAL",
  },
} as const;

export type CheckoutTier = keyof typeof STRIPE_PRICE_ENV;
export type CheckoutInterval = "month" | "year";

export interface StripePriceConfig {
  starter: { month: string; year: string };
  standard: { month: string; year: string };
  plus: { month: string; year: string };
  setupFee: string;
}

export interface StripeRuntimeConfig {
  secretKey: string;
  webhookSecret: string | undefined;
  prices: StripePriceConfig;
  multiAgentCoupon: string | undefined;
  appBaseUrl: string | undefined;
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getStripeSecretKey(): string | undefined {
  return readEnv("STRIPE_SECRET_KEY");
}

export function getWebhookSecret(): string | undefined {
  return readEnv("STRIPE_WEBHOOK_SECRET");
}

export function getMultiAgentCoupon(): string | undefined {
  return readEnv("STRIPE_COUPON_MULTI_AGENT");
}

export function getAppBaseUrl(): string | undefined {
  return readEnv("APP_BASE_URL")?.replace(/\/$/, "");
}

export function getPriceId(tier: CheckoutTier, interval: CheckoutInterval): string | undefined {
  return readEnv(STRIPE_PRICE_ENV[tier][interval]);
}

export function getSetupFeePriceId(): string | undefined {
  return readEnv("STRIPE_PRICE_SETUP_FEE");
}

export function missingCheckoutConfig(tier: CheckoutTier, interval: CheckoutInterval, setupFeeApplied: boolean): string[] {
  const missing: string[] = [];
  if (!getStripeSecretKey()) missing.push("STRIPE_SECRET_KEY");
  if (!getPriceId(tier, interval)) missing.push(STRIPE_PRICE_ENV[tier][interval]);
  if (setupFeeApplied && !getSetupFeePriceId()) missing.push("STRIPE_PRICE_SETUP_FEE");
  return missing;
}

export function isStripeSecretConfigured(): boolean {
  return Boolean(getStripeSecretKey());
}
