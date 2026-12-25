import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { after, before, describe, it } from "node:test";
import Stripe from "stripe";
import app from "../app";

async function listen(server: Server): Promise<number> {
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("failed to bind test server");
  }
  return address.port;
}

describe("stripe HTTP routes", () => {
  const originalEnv = { ...process.env };
  let server: Server;
  let baseUrl: string;

  before(async () => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    delete process.env.STRIPE_PRICE_STARTER_MONTHLY;
    delete process.env.STRIPE_PRICE_STANDARD_MONTHLY;
    delete process.env.STRIPE_PRICE_SETUP_FEE;
    server = createServer(app);
    const port = await listen(server);
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    process.env = originalEnv;
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("returns 400 for an invalid checkout body", async () => {
    const res = await fetch(`${baseUrl}/api/stripe/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "starter", interval: "month", quantity: 0 }),
    });
    const body = (await res.json()) as { error: string };
    assert.equal(res.status, 400);
    assert.match(body.error, /invalid checkout request/i);
  });

  it("returns 503 when checkout is valid but Stripe is not configured", async () => {
    const res = await fetch(`${baseUrl}/api/stripe/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "starter", interval: "month", quantity: 1 }),
    });
    const body = (await res.json()) as { error: string };
    assert.equal(res.status, 503);
    assert.match(body.error, /not configured/i);
  });

  it("returns 400 for an invalid checkout session id", async () => {
    const res = await fetch(`${baseUrl}/api/stripe/checkout-session/not-a-session`);
    assert.equal(res.status, 400);
  });

  it("returns 400 when the webhook signature is missing", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_routes";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_routes";
    const res = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "evt_test" }),
    });
    const body = (await res.json()) as { error: string };
    assert.equal(res.status, 400);
    assert.match(body.error, /signature/i);
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
  });

  it("accepts a signed webhook payload and rejects a tampered one", async () => {
    const secret = "whsec_routes_signed";
    process.env.STRIPE_SECRET_KEY = "sk_test_routes";
    process.env.STRIPE_WEBHOOK_SECRET = secret;
    const payload = JSON.stringify({
      id: "evt_http_webhook",
      object: "event",
      type: "customer.subscription.deleted",
      data: { object: { id: "sub_test", object: "subscription", status: "canceled" } },
    });
    const stripe = new Stripe("sk_test_routes", { apiVersion: "2026-12-16.endive" });
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });

    const ok = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Stripe-Signature": signature,
      },
      body: payload,
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { received: true });

    const bad = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Stripe-Signature": signature,
      },
      body: payload.replace("canceled", "active"),
    });
    assert.equal(bad.status, 400);

    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
  });
});
