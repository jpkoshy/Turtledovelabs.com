import type Stripe from "stripe";

export type CheckoutTier = "starter" | "standard" | "plus";
export type CheckoutInterval = "month" | "year";
export const monthlyCents = { starter: 6900, standard: 14900, plus: 24900 };
export const setupCents = 25000;

export class CatalogError extends Error {
  override name = "CatalogError";
}

export class CouponProvisionError extends Error {
  override name = "CouponProvisionError";
}

export const MULTI_AGENT_COUPON_ID = "tdl_multi_agent_v1";
export const PLAN_TIERS = ["starter", "standard", "plus"] as const;

export function priceFor(
  prices: Stripe.Price[],
  lookup: string,
  production: boolean,
  cents: number,
  interval?: CheckoutInterval,
) {
  const matches = prices.filter((p) => p.lookup_key === lookup);
  const price = matches[0];
  if (
    matches.length !== 1 ||
    !price?.active ||
    typeof price.product === "string" ||
    price.product.deleted ||
    !price.product.active ||
    price.product.livemode !== production ||
    price.livemode !== production ||
    price.currency !== "cad" ||
    price.unit_amount !== cents ||
    price.billing_scheme !== "per_unit" ||
    price.transform_quantity ||
    (interval
      ? price.type !== "recurring" ||
        price.recurring?.interval !== interval ||
        price.recurring.interval_count !== 1 ||
        price.recurring.usage_type !== "licensed"
      : price.type !== "one_time")
  ) {
    throw new CatalogError(`Missing or incorrect Stripe price: ${lookup}`);
  }
  return price;
}
