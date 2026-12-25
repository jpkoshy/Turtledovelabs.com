import { Router, type IRouter, type Request, type Response } from "express";
import Stripe from "stripe";
import { logger } from "../lib/logger";
import { getStripeClient } from "../stripe/client";
import {
  checkoutRequestSchema,
  checkoutSessionIdSchema,
  portalRequestSchema,
  resolveBaseUrl,
  resolveCheckoutPrices,
  buildCheckoutSessionParams,
  summarizeCheckoutSession,
} from "../stripe/checkout";
import { isStripeSecretConfigured, missingCheckoutConfig } from "../stripe/config";

const router: IRouter = Router();

function stripeUnavailable(res: Response, missing: string[]): void {
  logger.warn({ missing }, "stripe checkout is not configured");
  res.status(503).json({
    error: "Stripe checkout is not configured yet.",
    missing,
  });
}

router.post("/stripe/checkout", async (req: Request, res: Response) => {
  const parsed = checkoutRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid checkout request.",
      details: parsed.error.flatten(),
    });
    return;
  }

  const request = parsed.data;
  const prices = resolveCheckoutPrices(request);
  const missing = missingCheckoutConfig(request.tier, request.interval, prices.setupFeeApplied);
  if (missing.length > 0 || !prices.priceId) {
    stripeUnavailable(res, missing);
    return;
  }

  const stripe = getStripeClient();
  if (!stripe) {
    stripeUnavailable(res, ["STRIPE_SECRET_KEY"]);
    return;
  }

  try {
    const params = buildCheckoutSessionParams({
      request,
      baseUrl: resolveBaseUrl(req),
      priceId: prices.priceId,
      setupFeePriceId: prices.setupFeePriceId,
      couponId: prices.couponId,
    });
    const session = await stripe.checkout.sessions.create(params);
    if (!session.url) {
      logger.error({ sessionId: session.id }, "stripe checkout session missing url");
      res.status(502).json({ error: "Stripe did not return a checkout URL." });
      return;
    }
    logger.info(
      {
        sessionId: session.id,
        tier: request.tier,
        interval: request.interval,
        quantity: request.quantity,
        setupFeeApplied: prices.setupFeeApplied,
      },
      "stripe checkout session created",
    );
    res.status(200).json({ url: session.url });
  } catch (err) {
    logger.error({ err }, "stripe checkout session create failed");
    res.status(502).json({ error: "Unable to start Stripe Checkout." });
  }
});

router.get("/stripe/checkout-session/:sessionId", async (req: Request, res: Response) => {
  const parsed = checkoutSessionIdSchema.safeParse(req.params.sessionId);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Checkout Session id." });
    return;
  }

  if (!isStripeSecretConfigured()) {
    stripeUnavailable(res, ["STRIPE_SECRET_KEY"]);
    return;
  }

  const stripe = getStripeClient();
  if (!stripe) {
    stripeUnavailable(res, ["STRIPE_SECRET_KEY"]);
    return;
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(parsed.data);
    res.status(200).json(summarizeCheckoutSession(session));
  } catch (err) {
    logger.warn({ err, sessionId: parsed.data }, "stripe checkout session lookup failed");
    if (err instanceof Stripe.errors.StripeInvalidRequestError && err.statusCode === 404) {
      res.status(404).json({ error: "Checkout Session not found." });
      return;
    }
    res.status(502).json({ error: "Unable to load this Checkout Session." });
  }
});

router.post("/stripe/portal", async (req: Request, res: Response) => {
  const parsed = portalRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid billing portal request.",
      details: parsed.error.flatten(),
    });
    return;
  }

  if (!isStripeSecretConfigured()) {
    stripeUnavailable(res, ["STRIPE_SECRET_KEY"]);
    return;
  }

  const stripe = getStripeClient();
  if (!stripe) {
    stripeUnavailable(res, ["STRIPE_SECRET_KEY"]);
    return;
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(parsed.data.sessionId);
    const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
    if (!customerId) {
      res.status(400).json({ error: "This Checkout Session has no Stripe customer yet." });
      return;
    }

    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${resolveBaseUrl(req)}/marketplace`,
    });
    res.status(200).json({ url: portal.url });
  } catch (err) {
    logger.error({ err, sessionId: parsed.data.sessionId }, "stripe billing portal create failed");
    res.status(502).json({ error: "Unable to open the billing portal." });
  }
});

export default router;
