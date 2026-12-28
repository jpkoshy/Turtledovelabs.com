export type CheckoutTier = "starter" | "standard" | "plus";
export type CheckoutInterval = "month" | "year";

export async function priceFor(lookup: string) {
  // Only checkout needs the price database; other API routes must boot without it.
  const { pool } = await import("@workspace/db");
  const { rows } = await pool.query(
    `SELECT id FROM stripe.prices WHERE active AND currency='cad' AND lookup_key=$1`,
    [lookup],
  );
  if (rows.length !== 1) throw new Error("Stripe price unavailable");
  return rows[0].id as string;
}
