import type { Request, Response } from "express";
import type Stripe from "stripe";
import { logger } from "../lib/logger";
import { getStripeClient } from "./client";
import { getWebhookSecret, isStripeSecretConfigured } from "./config";

export function constructStripeEvent(
  stripe: Stripe,
  rawBody: Buffer | string,
  signature: string,
  webhookSecret: string,
): Stripe.Event {
  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
}

function logEvent(event: Stripe.Event, extra: Record<string, unknown> = {}): void {
  logger.info(
    {
      stripeEventId: event.id,
      stripeEventType: event.type,
      livemode: event.livemode,
      ...extra,
    },
    "stripe webhook",
  );
}

export function handleStripeEvent(event: Stripe.Event): void {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      logEvent(event, {
        sessionId: session.id,
        paymentStatus: session.payment_status,
        customerId: typeof session.customer === "string" ? session.customer : session.customer?.id,
        subscriptionId:
          typeof session.subscription === "string" ? session.subscription : session.subscription?.id,
        metadata: session.metadata ?? {},
      });
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      logEvent(event, {
        subscriptionId: subscription.id,
        status: subscription.status,
        customerId:
          typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        metadata: subscription.metadata ?? {},
      });
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      logEvent(event, {
        invoiceId: invoice.id,
        customerId: typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id,
        subscriptionId:
          typeof invoice.parent?.subscription_details?.subscription === "string"
            ? invoice.parent.subscription_details.subscription
            : invoice.parent?.subscription_details?.subscription?.id,
        attemptCount: invoice.attempt_count,
        amountDue: invoice.amount_due,
        currency: invoice.currency,
      });
      break;
    }
    default: {
      logEvent(event, { ignored: true });
    }
  }
}

export async function stripeWebhookHandler(req: Request, res: Response): Promise<void> {
  if (!isStripeSecretConfigured()) {
    res.status(503).json({ error: "Stripe is not configured yet." });
    return;
  }

  const webhookSecret = getWebhookSecret();
  if (!webhookSecret) {
    res.status(503).json({ error: "Stripe webhook secret is not configured yet." });
    return;
  }

  const stripe = getStripeClient();
  if (!stripe) {
    res.status(503).json({ error: "Stripe is not configured yet." });
    return;
  }

  const signature = req.get("stripe-signature");
  if (!signature) {
    res.status(400).json({ error: "Missing Stripe-Signature header." });
    return;
  }

  const rawBody = req.body;
  if (!Buffer.isBuffer(rawBody) && typeof rawBody !== "string") {
    res.status(400).json({ error: "Webhook requires the raw request body." });
    return;
  }

  let event: Stripe.Event;
  try {
    event = constructStripeEvent(stripe, rawBody, signature, webhookSecret);
  } catch (err) {
    logger.warn({ err }, "stripe webhook signature verification failed");
    res.status(400).json({ error: "Invalid Stripe webhook signature." });
    return;
  }

  try {
    handleStripeEvent(event);
    res.status(200).json({ received: true });
  } catch (err) {
    logger.error({ err, stripeEventId: event.id, stripeEventType: event.type }, "stripe webhook handler failed");
    res.status(500).json({ error: "Webhook handler failed." });
  }
}
