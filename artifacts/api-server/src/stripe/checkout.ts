import { z } from "zod";
import type Stripe from "stripe";
import {
  getMultiAgentCoupon,
  getPriceId,
  getSetupFeePriceId,
  type CheckoutInterval,
  type CheckoutTier,
} from "./config";

export const checkoutRequestSchema = z.object({
  tier: z.enum(["starter", "standard", "plus"]),
  interval: z.enum(["month", "year"]),
  quantity: z.number().int().min(1).max(50),
  customerEmail: z.string().email().optional(),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const portalRequestSchema = z.object({
  sessionId: z.string().regex(/^cs_[A-Za-z0-9_]+$/, "Invalid Checkout Session id"),
});

export const checkoutSessionIdSchema = z
  .string()
  .regex(/^cs_[A-Za-z0-9_]+$/, "Invalid Checkout Session id");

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

function integrationIdentifier(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let suffix = "";
  for (let i = 0; i < 8; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `turtledove_marketplace_${suffix}`;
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
    line_items: lineItems,
    success_url: `${baseUrl}/marketplace/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/marketplace#pricing`,
    metadata,
    subscription_data: { metadata },
    integration_identifier: integrationIdentifier(),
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

export function resolveCheckoutPrices(request: CheckoutRequest): {
  priceId: string | undefined;
  setupFeePriceId: string | undefined;
  couponId: string | undefined;
  setupFeeApplied: boolean;
} {
  const applySetupFee = setupFeeApplied(request.tier, request.interval);
  return {
    priceId: getPriceId(request.tier, request.interval),
    setupFeePriceId: applySetupFee ? getSetupFeePriceId() : undefined,
    couponId: getMultiAgentCoupon(),
    setupFeeApplied: applySetupFee,
  };
}

export function resolveBaseUrl(req: {
  get(name: string): string | undefined;
  protocol?: string;
}): string {
  const configured = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;

  const origin = req.get("origin")?.trim();
  if (origin) return origin.replace(/\/$/, "");

  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.get("host")?.trim();
  const proto = forwardedProto || req.protocol || "http";
  if (host) return `${proto}://${host}`.replace(/\/$/, "");

  return "http://localhost";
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
