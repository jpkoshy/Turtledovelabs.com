import assert from "node:assert/strict";
import { once } from "node:events";
import { it } from "node:test";
import Stripe from "stripe";
import app from "../app";
import { getUncachableStripeClient } from "../stripeClient";

it("uses the direct production account for checkout, confirmation and portal without a connector or database", async (t) => {
  const original = process.env;
  process.env = { ...original, REPLIT_DEPLOYMENT: "1" };
  t.after(() => {
    process.env = original;
  });
  delete process.env.REPLIT_CONNECTORS_HOSTNAME;
  delete process.env.DATABASE_URL;
  delete process.env.STRIPE_SECRET_KEY;
  await assert.rejects(getUncachableStripeClient(), /Live Stripe account required/);
  process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
  await assert.rejects(getUncachableStripeClient(), /Live Stripe account required/);
  process.env.STRIPE_SECRET_KEY = "sk_live_fixture";
  const stripe = await getUncachableStripeClient();
  const session = {
    id: "cs_live_fixture",
    url: "https://checkout.stripe.com/fixture",
    livemode: true,
    currency: "cad",
    amount_total: 6900,
    client_reference_id: "",
    customer: "cus_fixture",
    mode: "subscription",
    status: "complete",
    payment_status: "paid",
  };
  t.mock.method(Object.getPrototypeOf(stripe.prices), "list", async (params: Stripe.PriceListParams) => {
    assert.deepEqual(params.expand, ["data.product"]);
    assert.deepEqual(params.lookup_keys, ["tdl_starter_month_v1"]);
    return {
      data: [
        {
          id: "price_fixture",
          active: true,
          livemode: true,
          currency: "cad",
          unit_amount: 6900,
          lookup_key: "tdl_starter_month_v1",
          product: { id: "starter", active: true, livemode: true },
          type: "recurring",
          billing_scheme: "per_unit",
          recurring: { interval: "month", interval_count: 1, usage_type: "licensed" },
        },
      ],
    };
  });
  const sessions = Object.getPrototypeOf(stripe.checkout.sessions);
  t.mock.method(sessions, "create", async (params: Stripe.Checkout.SessionCreateParams) => {
    session.client_reference_id = params.client_reference_id!;
    return session;
  });
  t.mock.method(sessions, "retrieve", async () => session);
  t.mock.method(
    Object.getPrototypeOf(stripe.billingPortal.sessions),
    "create",
    async ({ customer }: { customer: string }) => {
      assert.equal(customer, session.customer);
      return { url: "https://billing.stripe.com/fixture" };
    },
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => {
    server.close();
  });
  await once(server, "listening");
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  const base = `http://127.0.0.1:${addr.port}/api/stripe`;
  const start = () =>
    fetch(`${base}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "starter", interval: "month", quantity: 1 }),
    });
  process.env.STRIPE_SECRET_KEY = "pk_live_fixture";
  assert.equal((await start()).status, 503);
  process.env.STRIPE_SECRET_KEY = "sk_live_fixture";
  const checkout = await start();
  assert.equal(checkout.status, 200);
  assert.deepEqual(await checkout.json(), { url: session.url });
  const cookie = checkout.headers.get("set-cookie")!.split(";")[0]!;
  const confirm = () => fetch(`${base}/checkout-session/${session.id}`, { headers: { cookie } });
  assert.equal((await confirm()).status, 200);
  const portal = await fetch(`${base}/portal`, {
    method: "POST",
    headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: session.id }),
  });
  assert.equal(portal.status, 200);
  assert.deepEqual(await portal.json(), { url: "https://billing.stripe.com/fixture" });
  session.livemode = false;
  assert.equal((await confirm()).status, 403);
  t.mock.method(sessions, "create", async () => {
    throw new Stripe.errors.StripePermissionError({ message: "private-fixture", statusCode: 403 });
  });
  const denied = await start();
  assert.equal(denied.status, 503);
  assert.doesNotMatch(await denied.text(), /private-fixture/);
});
