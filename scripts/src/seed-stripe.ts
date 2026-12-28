import { getUncachableStripeClient } from "./stripeClient";
const stripe = await getUncachableStripeClient();
if ((await stripe.balance.retrieve()).livemode) throw Error("This seed is sandbox only");
const plans: string[] = [];
for (const [tier, monthly] of Object.entries({ starter: 69, standard: 149, plus: 249, setup: 250 })) {
  const id = `tdl_${tier}_v1`;
  const product = await stripe.products.retrieve(id).catch(async (err) => {
    if (err.statusCode !== 404) throw err;
    return stripe.products.create({
      id,
      name: `Turtledove Labs ${tier === "setup" ? "one-time setup" : tier[0].toUpperCase() + tier.slice(1)}`,
      metadata: { tier },
    });
  });
  if (tier !== "setup") plans.push(product.id);
  for (const period of ["month", "year"] as const) {
    if (tier === "setup" && period === "year") continue;
    const lookup_key = tier === "setup" ? "tdl_setup_v1" : `tdl_${tier}_${period}_v1`;
    const existing = (await stripe.prices.list({ lookup_keys: [lookup_key], active: true })).data[0];
    const unit_amount = monthly * (period === "month" ? 100 : 1000);
    if (!existing)
      await stripe.prices.create({
        product: product.id,
        lookup_key,
        unit_amount,
        currency: "cad",
        ...(tier === "setup" ? {} : { recurring: { interval: period } }),
      });
    else if (
      existing.unit_amount !== unit_amount ||
      existing.currency !== "cad" ||
      existing.product !== product.id
    )
      throw Error("Unexpected existing price");
  }
}
const id = "tdl_multi_agent_v1";
await stripe.coupons.retrieve(id, { expand: ["applies_to"] }).catch(async (err) => {
  if (err.statusCode !== 404) throw err;
  return stripe.coupons.create({
    id,
    name: "Multi-agent savings",
    duration: "forever",
    percent_off: 10,
    applies_to: { products: plans },
  });
});
if (!(await stripe.billingPortal.configurations.list({ active: true })).data.length)
  await stripe.billingPortal.configurations.create({
    business_profile: { headline: "Manage your Turtledove Labs subscription" },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  });
console.log("Stripe test catalog ready");
