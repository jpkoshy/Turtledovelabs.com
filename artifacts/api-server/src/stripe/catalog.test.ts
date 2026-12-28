import assert from "node:assert/strict";
import { it } from "node:test";
import type Stripe from "stripe";
import { resolveCheckoutPrices } from "./checkout";
import { CatalogError, CouponProvisionError } from "./config";

const order = { tier: "standard", interval: "month", quantity: 3 } as const;

function planPrice(tier: "starter" | "standard" | "plus", interval: "month" | "year" = "month") {
  const monthly = { starter: 6900, standard: 14900, plus: 24900 }[tier];
  return {
    active: true,
    livemode: true,
    currency: "cad",
    id: `price_${tier}_${interval}`,
    lookup_key: `tdl_${tier}_${interval}_v1`,
    product: { id: tier, active: true, livemode: true },
    unit_amount: monthly * (interval === "year" ? 10 : 1),
    billing_scheme: "per_unit",
    type: "recurring",
    recurring: { interval, interval_count: 1, usage_type: "licensed" },
  };
}

const plan = planPrice("standard");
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
  id: "tdl_multi_agent_v1",
  valid: true,
  livemode: true,
  duration: "forever",
  percent_off: 10,
  applies_to: { products: ["starter", "standard", "plus"] },
};

function missingCoupon() {
  return Object.assign(new Error("No such coupon"), { statusCode: 404, code: "resource_missing" });
}

function client(
  data: unknown[],
  discount: typeof coupon | null = coupon,
  options: {
    createError?: unknown;
    retrieveError?: unknown;
  } = {},
) {
  let stored = discount;
  const retrieveCalls: unknown[] = [];
  const createCalls: unknown[] = [];
  const stripe = {
    prices: {
      list: async ({ lookup_keys }: { lookup_keys: string[] }) => ({
        data: data.filter((p) => lookup_keys.includes((p as Stripe.Price).lookup_key!)),
      }),
    },
    coupons: {
      retrieve: async (id: string, params?: { expand?: string[] }) => {
        retrieveCalls.push(params);
        assert.equal(id, "tdl_multi_agent_v1");
        assert.deepEqual(params?.expand, ["applies_to"]);
        if (options.retrieveError) throw options.retrieveError;
        if (!stored) throw missingCoupon();
        return stored;
      },
      create: async (params: Stripe.CouponCreateParams) => {
        createCalls.push(params);
        if (options.createError) throw options.createError;
        stored = {
          ...coupon,
          applies_to: { products: params.applies_to?.products ?? [] },
        };
        return stored;
      },
    },
  } as unknown as Stripe;
  return { stripe, retrieveCalls, createCalls };
}

const catalog = [planPrice("starter"), plan, planPrice("plus"), fee];

it("resolves a live monthly subscription and one setup fee directly from Stripe", async () => {
  const { stripe, retrieveCalls } = client(catalog);
  assert.deepEqual(await resolveCheckoutPrices(order, stripe, true), {
    priceId: "price_standard_month",
    setupFeePriceId: "price_fee",
    couponId: "tdl_multi_agent_v1",
  });
  assert.equal(retrieveCalls.length, 1);
});

it("omits setup and discount for a single annual agent", async () => {
  const annual = planPrice("standard", "year");
  const { stripe } = client([annual], null);
  assert.deepEqual(
    await resolveCheckoutPrices({ ...order, interval: "year", quantity: 1 }, stripe, true),
    { priceId: "price_standard_year", setupFeePriceId: undefined, couponId: undefined },
  );
});

it("creates the missing multi-agent coupon restricted to the three plan products", async () => {
  const { stripe, createCalls } = client(catalog, null);
  assert.deepEqual(await resolveCheckoutPrices(order, stripe, true), {
    priceId: "price_standard_month",
    setupFeePriceId: "price_fee",
    couponId: "tdl_multi_agent_v1",
  });
  assert.equal(createCalls.length, 1);
  assert.deepEqual(createCalls[0], {
    id: "tdl_multi_agent_v1",
    name: "Multi-agent savings",
    duration: "forever",
    percent_off: 10,
    applies_to: { products: ["starter", "standard", "plus"] },
  });
});

it("rejects a coupon whose applies_to was not expanded", async () => {
  const { stripe } = client(catalog, { ...coupon, applies_to: undefined as unknown as typeof coupon.applies_to });
  await assert.rejects(resolveCheckoutPrices(order, stripe, true), CatalogError);
});

it("surfaces a restricted-key permission failure instead of charging the undiscounted price", async () => {
  const { stripe } = client(catalog, null, {
    createError: Object.assign(new Error("permission"), { statusCode: 403 }),
  });
  await assert.rejects(resolveCheckoutPrices(order, stripe, true), CouponProvisionError);
});

it("rejects test prices, incorrect terms, missing fees and unsafe discounts in production", async () => {
  for (const catalogCase of [
    client([{ ...plan, livemode: false }, planPrice("starter"), planPrice("plus"), fee]),
    client([{ ...plan, product: { ...plan.product, active: false } }, planPrice("starter"), planPrice("plus"), fee]),
    client([plan, planPrice("starter"), planPrice("plus")]),
    client([plan, plan, planPrice("starter"), planPrice("plus"), fee]),
    client([plan, planPrice("starter"), planPrice("plus"), { ...fee, unit_amount: 1 }]),
    client([{ ...plan, currency: "usd" }, planPrice("starter"), planPrice("plus"), fee]),
    client([{ ...plan, recurring: { ...plan.recurring, interval: "week" } }, planPrice("starter"), planPrice("plus"), fee]),
    client(catalog, { ...coupon, duration: "once" }),
    client(catalog, {
      ...coupon,
      applies_to: { products: ["starter", "standard", "plus", "setup"] },
    }),
  ]) {
    await assert.rejects(resolveCheckoutPrices(order, catalogCase.stripe, true), CatalogError);
  }
});
