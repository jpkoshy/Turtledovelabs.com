import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Stripe from "stripe";
import { constructStripeEvent } from "./webhook";

const stripe = new Stripe("sk_test_webhook_signature_verification", {
  apiVersion: "2026-12-16.endive",
});

describe("constructStripeEvent", () => {
  const secret = "whsec_test_secret";
  const payload = JSON.stringify({
    id: "evt_test_webhook",
    object: "event",
    type: "checkout.session.completed",
    data: { object: { id: "cs_test_123", object: "checkout.session" } },
  });

  it("accepts a payload signed with the webhook secret", () => {
    const header = stripe.webhooks.generateTestHeaderString({
      payload,
      secret,
    });
    const event = constructStripeEvent(stripe, payload, header, secret);
    assert.equal(event.id, "evt_test_webhook");
    assert.equal(event.type, "checkout.session.completed");
  });

  it("rejects a payload with an invalid signature", () => {
    assert.throws(
      () => constructStripeEvent(stripe, payload, "t=1,v1=deadbeef", secret),
      /signature/i,
    );
  });

  it("rejects a payload signed with a different secret", () => {
    const header = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: "whsec_other_secret",
    });
    assert.throws(() => constructStripeEvent(stripe, payload, header, secret));
  });
});
