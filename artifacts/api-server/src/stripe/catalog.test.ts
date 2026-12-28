import assert from "node:assert/strict";
import { it } from "node:test";
import type Stripe from "stripe";
import { resolveCheckoutPrices } from "./checkout";
import { CatalogError } from "./config";

const order = { tier: "standard", interval: "month", quantity: 3 } as const;
const plan = {
  active: true,
  livemode: true,
  currency: "cad",
  id: "price_plan",
  lookup_key: "tdl_standard_month_v1",
  product: { id: "standard", active: true, livemode: true },
  unit_amount: 14900,
  billing_scheme: "per_unit",
  type: "recurring",
  recurring: { interval: "month", interval_count: 1, usage_type: "licensed" },
};
const fee = {
  ...plan,
  product: { id: "setup", active: true, livemode: true },
  id: "price_fee",
  lookup_key: "tdl_setup_v1",
  unit_amount: 25000,
  type: "one_time",
  recurring: null,
};
const coupon = {
  valid: true,
  livemode: true,
  duration: "forever",
  percent_off: 10,
  applies_to: { products: ["standard"] },
};
function client(data: unknown[], discount = coupon) {
  return {
    prices: {
      list: async ({ lookup_keys }: { lookup_keys: string[] }) => ({
        data: data.filter((p) => lookup_keys.includes((p as Stripe.Price).lookup_key!)),
      }),
    },
    coupons: {
      retrieve: async (id: string) => {
        assert.equal(id, "tdl_multi_agent_v1");
        return discount;
      },
    },
  } as unknown as Stripe;
}

it("resolves a live monthly subscription and one setup fee directly from Stripe", async () => {
  assert.deepEqual(await resolveCheckoutPrices(order, client([fee, plan]), true), {
    priceId: "price_plan",
    setupFeePriceId: "price_fee",
    couponId: "tdl_multi_agent_v1",
  });
});
it("omits setup and discount for a single annual agent", async () => {
  const annual = {
    ...plan,
    lookup_key: "tdl_standard_year_v1",
    unit_amount: 149000,
    recurring: { ...plan.recurring, interval: "year" },
  };
  assert.deepEqual(
    await resolveCheckoutPrices({ ...order, interval: "year", quantity: 1 }, client([annual]), true),
    { priceId: "price_plan", setupFeePriceId: undefined, couponId: undefined },
  );
});
it("rejects test prices, incorrect terms, missing fees and unsafe discounts in production", async () => {
  for (const catalog of [
    client([{ ...plan, livemode: false }, fee]),
    client([{ ...plan, product: { ...plan.product, active: false } }, fee]),
    client([plan]),
    client([plan, plan, fee]),
    client([plan, { ...fee, unit_amount: 1 }]),
    client([{ ...plan, currency: "usd" }, fee]),
    client([{ ...plan, recurring: { ...plan.recurring, interval: "week" } }, fee]),
    client([plan, fee], { ...coupon, duration: "once" }),
    client([plan, fee], {
      ...coupon,
      applies_to: { products: ["standard", "setup"] },
    }),
  ]) {
    await assert.rejects(resolveCheckoutPrices(order, catalog, true), CatalogError);
  }
});
