import type { Request, Response } from "express";
import type Stripe from "stripe";
import { getStripeSync } from "../stripeClient";

export function constructStripeEvent(
  stripe: Stripe,
  payload: Buffer | string,
  signature: string,
  secret: string,
) {
  return stripe.webhooks.constructEvent(payload, signature, secret);
}

export async function stripeWebhookHandler(req: Request, res: Response): Promise<void> {
  const signature = req.get("stripe-signature");
  if (!signature || !Buffer.isBuffer(req.body)) {
    res.status(400).json({ error: "Raw body and Stripe signature required." });
    return;
  }
  try {
    const sync = await (req.app.locals.getStripeSync ?? getStripeSync)();
    await sync.processWebhook(req.body, signature);
    res.json({ received: true });
  } catch (error) {
    if (error instanceof Error && /signature|timestamp outside/i.test(error.message)) {
      res.status(400).json({ error: "Invalid Stripe signature." });
      return;
    }
    req.log.error("Stripe webhook processing failed");
    res.status(500).json({ error: "Unable to process webhook." });
  }
}
