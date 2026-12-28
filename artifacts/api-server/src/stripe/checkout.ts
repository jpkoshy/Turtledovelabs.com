import { z } from "zod";
import type Stripe from "stripe";
import {
  CatalogError,
  monthlyCents,
  setupCents,
  priceFor,
  type CheckoutInterval,
  type CheckoutTier,
} from "./config";

export const checkoutRequestSchema = z.object({
  tier: z.enum(["starter", "standard", "plus"]),
  interval: z.enum(["month", "year"]),
  quantity: z.number().int().min(1).max(20),
  customerEmail: z.string().email().optional(),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const portalRequestSchema = z.object({
  sessionId: z.string().regex(/^cs_[A-Za-z0-9_]+$/, "Invalid Checkout Session id"),
});

export const checkoutSessionIdSchema = z.string().regex(/^cs_[A-Za-z0-9_]+$/, "Invalid Checkout Session id");

export function setupFeeApplied(tier: CheckoutTier, interval: CheckoutInterval): boolean {
  return interval === "month" && (tier === "standard" || tier === "plus");
}

export function multiAgentDiscountApplies(quantity: number, couponId: string | undefined): boolean {
  return quantity >= 3 && Boolean(couponId);
}

export function checkoutMetadata(input: CheckoutRequest): Record<string, string> {
  return {
    tier: input.tier,
    interval: input.interval,
    quantity: String(input.quantity),
    setupFeeApplied: setupFeeApplied(input.tier, input.interval) ? "true" : "false",
  };
}

export interface BuildCheckoutSessionParamsInput {
  request: CheckoutRequest;
  baseUrl: string;
  priceId: string;
  setupFeePriceId?: string;
  couponId?: string;
}

export function buildCheckoutSessionParams(
  input: BuildCheckoutSessionParamsInput,
): Stripe.Checkout.SessionCreateParams {
  const { request, baseUrl, priceId, setupFeePriceId, couponId } = input;
  const applySetupFee = setupFeeApplied(request.tier, request.interval);
  const metadata = checkoutMetadata(request);
  const applyCoupon = multiAgentDiscountApplies(request.quantity, couponId);

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    { price: priceId, quantity: request.quantity },
  ];

  if (applySetupFee) {
    if (!setupFeePriceId) {
      throw new Error("STRIPE_PRICE_SETUP_FEE is required when the setup fee applies");
    }
    lineItems.push({ price: setupFeePriceId, quantity: 1 });
  }

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    adaptive_pricing: { enabled: false },
    line_items: lineItems,
    success_url: `${baseUrl}/marketplace/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/marketplace#pricing`,
    metadata,
    subscription_data: { metadata },
  };

  if (request.customerEmail) {
    params.customer_email = request.customerEmail;
  }

  if (applyCoupon && couponId) {
    params.discounts = [{ coupon: couponId }];
  } else {
    params.allow_promotion_codes = true;
  }

  return params;
}

export async function resolveCheckoutPrices(request: CheckoutRequest, stripe: Stripe, production: boolean) {
  const setup = setupFeeApplied(request.tier, request.interval);
  const planKey = `tdl_${request.tier}_${request.interval}_v1`;
  const setupKey = "tdl_setup_v1";
  const couponId = request.quantity >= 3 ? "tdl_multi_agent_v1" : undefined;
  const [prices, coupon] = await Promise.all([
    stripe.prices.list({
      active: true,
      currency: "cad",
      expand: ["data.product"],
      lookup_keys: setup ? [planKey, setupKey] : [planKey],
    }),
    couponId ? stripe.coupons.retrieve(couponId) : undefined,
  ]);
  const amount = monthlyCents[request.tier] * (request.interval === "year" ? 10 : 1);
  const plan = priceFor(prices.data, planKey, production, amount, request.interval);
  const fee = setup ? priceFor(prices.data, setupKey, production, setupCents) : undefined;
  const productId = (price: Stripe.Price) =>
    typeof price.product === "string" ? price.product : price.product.id;
  if (
    couponId &&
    (!coupon?.valid ||
      coupon.livemode !== production ||
      coupon.duration !== "forever" ||
      coupon.percent_off !== 10 ||
      !coupon.applies_to?.products.includes(productId(plan)) ||
      (fee && coupon.applies_to.products.includes(productId(fee))))
  ) {
    throw new CatalogError("Invalid multi-agent coupon");
  }
  return { priceId: plan.id, setupFeePriceId: fee?.id, couponId };
}

export function resolveBaseUrl(): string {
  const configured = process.env.APP_BASE_URL?.trim();
  const domain =
    process.env.REPLIT_DEPLOYMENT === "1" ? "www.turtledovelabs.com" : process.env.REPLIT_DEV_DOMAIN;
  if (!configured && !domain) throw Error("Missing application URL");
  return new URL(configured || `https://${domain}`).origin;
}

export function summarizeCheckoutSession(session: Stripe.Checkout.Session) {
  return {
    id: session.id,
    status: session.status,
    paymentStatus: session.payment_status,
    customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
    amountTotal: session.amount_total,
    currency: session.currency,
    metadata: session.metadata ?? {},
  };
}

// Do not hand off a session that differs from the quoted marketplace terms.
export function matchesQuote(
  request: CheckoutRequest,
  session: Pick<Stripe.Checkout.Session, "amount_total" | "currency" | "livemode">,
  production: boolean,
) {
  const subtotal = monthlyCents[request.tier] * request.quantity * (request.interval === "year" ? 10 : 1);
  const recurring = request.quantity >= 3 ? (subtotal * 9) / 10 : subtotal;
  const setup = setupFeeApplied(request.tier, request.interval) ? setupCents : 0;
  return (
    session.livemode === production &&
    session.currency === "cad" &&
    session.amount_total === recurring + setup
  );
}
