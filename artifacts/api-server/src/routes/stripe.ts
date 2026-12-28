import { Router, type IRouter, type Request, type Response } from "express";
import { randomBytes, createHash } from "node:crypto";
import cookieParser from "cookie-parser";
import Stripe from "stripe";
import { getUncachableStripeClient, StripeModeError } from "../stripeClient";
import {
  checkoutRequestSchema,
  checkoutSessionIdSchema,
  portalRequestSchema,
  matchesQuote,
  resolveBaseUrl,
  resolveCheckoutPrices,
  buildCheckoutSessionParams,
  summarizeCheckoutSession,
} from "../stripe/checkout";
import { CatalogError, CouponProvisionError } from "../stripe/config";
import { reconcileCheckout } from "../stripe/client";
const router: IRouter = Router();
router.use("/stripe", cookieParser(), (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
router.post("/stripe/checkout", async (req, res): Promise<void> => {
  const input = checkoutRequestSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "Invalid checkout request." });
    return;
  }
  const production = process.env.REPLIT_DEPLOYMENT === "1";
  if (production ? !process.env.STRIPE_SECRET_KEY?.trim() : !process.env.REPLIT_CONNECTORS_HOSTNAME) {
    req.log.error(
      { stage: "credentials", reason: production ? "missing_live_secret" : "missing_connector" },
      "Stripe checkout failed",
    );
    res.status(503).json({ error: "Stripe checkout is not configured yet." });
    return;
  }
  let stage = "credentials";
  try {
    const stripe = await getUncachableStripeClient();
    stage = "return_url";
    const baseUrl = resolveBaseUrl();
    stage = "catalog";
    const prices = await resolveCheckoutPrices(input.data, stripe, production);
    stage = "session_parameters";
    const params = buildCheckoutSessionParams({
      request: input.data,
      baseUrl,
      ...prices,
    });
    // Bind billing access to the browser that started checkout, not the URL alone.
    const token = randomBytes(32).toString("hex");
    stage = "session_create";
    const session = await stripe.checkout.sessions.create({
      ...params,
      client_reference_id: digest(token),
    });
    stage = "session_verification";
    if (!matchesQuote(input.data, session, production)) {
      req.log.error({ stage, reason: "quote_mismatch" }, "Stripe checkout failed");
      await stripe.checkout.sessions.expire(session.id);
      res.status(503).json({
        error: "We couldn’t verify the quoted price. Please contact us before subscribing.",
      });
      return;
    }
    if (!session.url) throw Error("Missing checkout URL");
    res.cookie("tdl_checkout", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/api/stripe",
      maxAge: 86400000,
    });
    res.json({ url: session.url });
  } catch (e) {
    if (e instanceof CatalogError) {
      req.log.error({ reason: e.message }, "Stripe catalog unavailable");
      res.status(503).json({
        error: "We couldn’t verify the quoted price. Please contact us before subscribing.",
      });
      return;
    }
    if (e instanceof CouponProvisionError) {
      req.log.error({ stage, reason: e.message }, "Stripe multi-agent coupon unavailable");
      res.status(503).json({
        error: "The 3+ agent discount could not be applied. Please contact us before subscribing.",
      });
      return;
    }
    // Stripe error messages and raw response bodies can contain keys or customer data.
    const provider = e instanceof Stripe.errors.StripeError ? e : undefined;
    const modeError = e instanceof StripeModeError;
    req.log.error(
      {
        stage,
        reason: modeError ? "wrong_key_type_or_mode" : (provider?.type ?? "unexpected_error"),
        stripeStatus: provider?.statusCode,
        stripeCode: provider?.code,
        stripeParam: provider?.param,
      },
      "Stripe checkout failed",
    );
    if (modeError || provider?.statusCode === 401 || provider?.statusCode === 403) {
      res.status(503).json({ error: "Checkout is unavailable. Please contact us for help subscribing." });
      return;
    }
    res.status(502).json({
      error: "Unable to start Stripe Checkout. Please try again or contact us.",
    });
  }
});
async function withSession(req: Request, res: Response, id: string, portal: boolean) {
  const token = req.cookies?.tdl_checkout;
  if (typeof token !== "string" || !token) {
    res.status(403).json({ error: "Use the browser that started checkout." });
    return;
  }
  try {
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(id);
    if (
      session.livemode !== (process.env.REPLIT_DEPLOYMENT === "1") ||
      session.client_reference_id !== digest(token)
    ) {
      res.status(403).json({ error: "Use the browser that started checkout." });
      return;
    }
    if (
      session.status !== "complete" ||
      session.payment_status === "unpaid" ||
      session.mode !== "subscription"
    ) {
      res.status(409).json({
        error: "Payment has not been confirmed. Refresh to check again.",
      });
      return;
    }
    if (!portal) {
      if (
        process.env.DATABASE_URL &&
        (process.env.REPLIT_DEPLOYMENT !== "1" || process.env.STRIPE_WEBHOOK_SECRET)
      )
        await reconcileCheckout(session).catch(() => req.log.warn("Checkout sync deferred to webhook"));
      res.json(summarizeCheckoutSession(session));
      return;
    }
    const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
    if (!customer) {
      res.status(409).json({ error: "Billing is not available yet." });
      return;
    }
    const billing = await stripe.billingPortal.sessions.create({
      customer,
      return_url: `${resolveBaseUrl()}/marketplace#pricing`,
    });
    res.json({ url: billing.url });
  } catch {
    res.status(502).json({
      error: "Unable to load Stripe billing details. Please try again.",
    });
  }
}
router.get("/stripe/checkout-session/:sessionId", async (req, res): Promise<void> => {
  const id = checkoutSessionIdSchema.safeParse(req.params.sessionId);
  if (!id.success) {
    res.status(400).json({ error: "Invalid Checkout Session id." });
    return;
  }
  await withSession(req, res, id.data, false);
});
router.post("/stripe/portal", async (req, res): Promise<void> => {
  const input = portalRequestSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "Invalid billing portal request." });
    return;
  }
  await withSession(req, res, input.data.sessionId, true);
});
export default router;
