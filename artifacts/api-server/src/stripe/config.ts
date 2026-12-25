import { pool } from "@workspace/db";
export type CheckoutTier = "starter" | "standard" | "plus";
export type CheckoutInterval = "month" | "year";

export async function priceFor(lookup: string) {
  const { rows } = await pool.query(
    `SELECT id FROM stripe.prices WHERE active AND currency='cad' AND lookup_key=$1`,
    [lookup],
  );
  if (rows.length !== 1) throw new Error("Stripe price unavailable");
  return rows[0].id as string;
}
