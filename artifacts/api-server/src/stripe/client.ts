import Stripe from "stripe";
import { getStripeSecretKey } from "./config";

let cached: { key: string; client: Stripe } | null = null;

/** Instantiates a Stripe client for the current secret key. Never logs the key. */
export function getStripeClient(): Stripe | null {
  const secretKey = getStripeSecretKey();
  if (!secretKey) return null;
  if (!cached || cached.key !== secretKey) {
    cached = {
      key: secretKey,
      client: new Stripe(secretKey, {
        apiVersion: "2026-12-16.endive",
        appInfo: {
          name: "turtledovelabs.com",
          url: "https://www.turtledovelabs.com",
        },
      }),
    };
  }
  return cached.client;
}
