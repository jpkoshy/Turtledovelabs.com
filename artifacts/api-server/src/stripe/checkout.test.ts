import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCheckoutSessionParams,
  checkoutRequestSchema,
  multiAgentDiscountApplies,
  setupFeeApplied,
} from "./checkout";

const baseRequest = {
  tier: "standard" as const,
  interval: "month" as const,
  quantity: 1,
};

describe("setupFeeApplied", () => {
  it("charges the setup fee for monthly Standard and Plus", () => {
    assert.equal(setupFeeApplied("standard", "month"), true);
    assert.equal(setupFeeApplied("plus", "month"), true);
  });

  it("waives the setup fee for Starter and for annual plans", () => {
    assert.equal(setupFeeApplied("starter", "month"), false);
    assert.equal(setupFeeApplied("starter", "year"), false);
    assert.equal(setupFeeApplied("standard", "year"), false);
    assert.equal(setupFeeApplied("plus", "year"), false);
  });
});

describe("multiAgentDiscountApplies", () => {
  it("applies only when quantity is 3 or more and a coupon is configured", () => {
    assert.equal(multiAgentDiscountApplies(2, "zmiyrHph"), false);
    assert.equal(multiAgentDiscountApplies(3, "zmiyrHph"), true);
    assert.equal(multiAgentDiscountApplies(3, undefined), false);
  });
});

describe("checkoutRequestSchema", () => {
  it("accepts a valid payload", () => {
    const parsed = checkoutRequestSchema.safeParse({
      tier: "plus",
      interval: "year",
      quantity: 4,
      customerEmail: "buyer@example.com",
    });
    assert.equal(parsed.success, true);
  });

  it("rejects invalid tier, interval, quantity, and email", () => {
    assert.equal(checkoutRequestSchema.safeParse({ ...baseRequest, tier: "enterprise" }).success, false);
    assert.equal(checkoutRequestSchema.safeParse({ ...baseRequest, interval: "week" }).success, false);
    assert.equal(checkoutRequestSchema.safeParse({ ...baseRequest, quantity: 0 }).success, false);
    assert.equal(checkoutRequestSchema.safeParse({ ...baseRequest, quantity: 51 }).success, false);
    assert.equal(checkoutRequestSchema.safeParse({ ...baseRequest, quantity: 1.5 }).success, false);
    assert.equal(
      checkoutRequestSchema.safeParse({ ...baseRequest, customerEmail: "not-an-email" }).success,
      false,
    );
  });
});

describe("buildCheckoutSessionParams", () => {
  it("adds the setup fee line item for monthly Standard", () => {
    const params = buildCheckoutSessionParams({
      request: { tier: "standard", interval: "month", quantity: 2 },
      baseUrl: "https://www.turtledovelabs.com",
      priceId: "price_standard_monthly",
      setupFeePriceId: "price_setup",
    });

    assert.equal(params.mode, "subscription");
    assert.equal(params.adaptive_pricing?.enabled, false);
    assert.deepEqual(params.line_items, [
      { price: "price_standard_monthly", quantity: 2 },
      { price: "price_setup", quantity: 1 },
    ]);
    assert.equal(params.allow_promotion_codes, true);
    assert.equal(params.discounts, undefined);
    assert.equal(params.metadata?.setupFeeApplied, "true");
    assert.equal(
      params.success_url,
      "https://www.turtledovelabs.com/marketplace/checkout/success?session_id={CHECKOUT_SESSION_ID}",
    );
    assert.equal(params.cancel_url, "https://www.turtledovelabs.com/marketplace#pricing");
    assert.equal("automatic_tax" in params, false);
    assert.equal("payment_method_types" in params, false);
  });

  it("omits the setup fee for Starter monthly and for annual Plus", () => {
    const starter = buildCheckoutSessionParams({
      request: { tier: "starter", interval: "month", quantity: 1 },
      baseUrl: "https://example.test",
      priceId: "price_starter_monthly",
      setupFeePriceId: "price_setup",
    });
    const annual = buildCheckoutSessionParams({
      request: { tier: "plus", interval: "year", quantity: 1 },
      baseUrl: "https://example.test",
      priceId: "price_plus_annual",
      setupFeePriceId: "price_setup",
    });

    assert.deepEqual(starter.line_items, [{ price: "price_starter_monthly", quantity: 1 }]);
    assert.deepEqual(annual.line_items, [{ price: "price_plus_annual", quantity: 1 }]);
    assert.equal(starter.metadata?.setupFeeApplied, "false");
    assert.equal(annual.metadata?.setupFeeApplied, "false");
  });

  it("applies the multi-agent coupon at quantity 3 and does not allow promotion codes", () => {
    const params = buildCheckoutSessionParams({
      request: { tier: "plus", interval: "month", quantity: 3 },
      baseUrl: "https://example.test",
      priceId: "price_plus_monthly",
      setupFeePriceId: "price_setup",
      couponId: "coupon_multi",
    });

    assert.deepEqual(params.discounts, [{ coupon: "coupon_multi" }]);
    assert.equal(params.allow_promotion_codes, undefined);
    assert.equal(params.line_items?.length, 2);
  });
});

import { assertStripeMode } from "../stripeClient";
import { matchesQuote } from "./checkout";

describe("Stripe production safeguards", () => {
  it("rejects sandbox credentials in production and live credentials in development", () => {
    for (const kind of ["rk", "sk"]) {
      assert.throws(() => assertStripeMode(`${kind}_test_example`, true));
      assert.throws(() => assertStripeMode(`${kind}_live_example`, false));
      assertStripeMode(`${kind}_live_example`, true);
      assertStripeMode(`${kind}_test_example`, false);
    }
    assert.throws(() => assertStripeMode("unknown", true));
  });
  it("checks mode, currency, setup and discount before redirect", () => {
    const order = { ...baseRequest, quantity: 3 };
    const session = { amount_total: 65230, livemode: true, currency: "cad" };
    assert.ok(matchesQuote(order, session, true));
    assert.ok(!matchesQuote(order, session, false));
    assert.ok(!matchesQuote(order, { ...session, currency: "usd" }, true));
    assert.ok(!matchesQuote(order, { ...session, amount_total: 69700 }, true));
    assert.ok(matchesQuote({ ...order, interval: "year" }, { ...session, amount_total: 402300 }, true));
  });
});
