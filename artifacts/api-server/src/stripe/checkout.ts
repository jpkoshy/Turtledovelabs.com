import { z } from "zod";
import type Stripe from "stripe";
import {
  CatalogError,
  CouponProvisionError,
  MULTI_AGENT_COUPON_ID,
  PLAN_TIERS,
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

function productId(price: Stripe.Price): string {
  return typeof price.product === "string" ? price.product : price.product.id;
}

function stripeStatus(err: unknown): number | undefined {
  return err && typeof err === "object" && "statusCode" in err
    ? (err as { statusCode?: number }).statusCode
    : undefined;
}

function isPermissionFailure(err: unknown): boolean {
  const status = stripeStatus(err);
  return status === 401 || status === 403;
}

async function retrieveMultiAgentCoupon(stripe: Stripe): Promise<Stripe.Coupon> {
  // applies_to is omitted unless expanded; without it the product restriction check cannot run.
  return stripe.coupons.retrieve(MULTI_AGENT_COUPON_ID, { expand: ["applies_to"] });
}

export async function ensureMultiAgentCoupon(stripe: Stripe, planProductIds: string[]): Promise<Stripe.Coupon> {
  try {
    return await retrieveMultiAgentCoupon(stripe);
  } catch (err) {
    if (isPermissionFailure(err)) {
      throw new CouponProvisionError(
        "The Stripe key cannot read the multi-agent coupon. Grant coupon read permission.",
      );
    }
    if (stripeStatus(err) !== 404) throw err;
  }

  let createError: unknown;
  try {
    await stripe.coupons.create(
      {
        id: MULTI_AGENT_COUPON_ID,
        name: "Multi-agent savings",
        duration: "forever",
        percent_off: 10,
        applies_to: { products: planProductIds },
      },
      { idempotencyKey: `${MULTI_AGENT_COUPON_ID}_create` },
    );
  } catch (err) {
    if (isPermissionFailure(err)) {
      throw new CouponProvisionError(
        "The Stripe key cannot create the multi-agent coupon. Grant coupon write permission, or create tdl_multi_agent_v1 in Stripe restricted to the three plan products.",
      );
    }
    createError = err;
  }

  try {
    return await retrieveMultiAgentCoupon(stripe);
  } catch (err) {
    if (isPermissionFailure(err)) {
      throw new CouponProvisionError(
        "The Stripe key cannot read the multi-agent coupon. Grant coupon read permission.",
      );
    }
    throw createError ?? err;
  }
}

function assertSafeMultiAgentCoupon(
  coupon: Stripe.Coupon,
  production: boolean,
  planProductId: string,
  setupProductId?: string,
): void {
  const products = coupon.applies_to?.products;
  if (
    !coupon.valid ||
    coupon.livemode !== production ||
    coupon.duration !== "forever" ||
    coupon.percent_off !== 10 ||
    !products?.includes(planProductId) ||
    (setupProductId !== undefined && products.includes(setupProductId))
  ) {
    throw new CatalogError("Invalid multi-agent coupon");
  }
}

export async function resolveCheckoutPrices(request: CheckoutRequest, stripe: Stripe, production: boolean) {
  const setup = setupFeeApplied(request.tier, request.interval);
  const planKey = `tdl_${request.tier}_${request.interval}_v1`;
  const setupKey = "tdl_setup_v1";
  const couponNeeded = request.quantity >= 3;
  const planKeys = couponNeeded
    ? PLAN_TIERS.map((tier) => `tdl_${tier}_${request.interval}_v1`)
    : [planKey];
  const prices = await stripe.prices.list({
    active: true,
    currency: "cad",
    expand: ["data.product"],
    lookup_keys: setup ? [...planKeys, setupKey] : planKeys,
  });
  const amount = monthlyCents[request.tier] * (request.interval === "year" ? 10 : 1);
  const plan = priceFor(prices.data, planKey, production, amount, request.interval);
  const fee = setup ? priceFor(prices.data, setupKey, production, setupCents) : undefined;

  let couponId: string | undefined;
  if (couponNeeded) {
    const planProductIds = PLAN_TIERS.map((tier) => {
      const key = `tdl_${tier}_${request.interval}_v1`;
      const cents = monthlyCents[tier] * (request.interval === "year" ? 10 : 1);
      return productId(priceFor(prices.data, key, production, cents, request.interval));
    });
    const coupon = await ensureMultiAgentCoupon(stripe, planProductIds);
    assertSafeMultiAgentCoupon(coupon, production, productId(plan), fee ? productId(fee) : undefined);
    couponId = MULTI_AGENT_COUPON_ID;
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
