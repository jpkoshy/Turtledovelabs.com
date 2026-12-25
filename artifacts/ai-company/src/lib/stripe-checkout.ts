export type MarketplaceTier = 'starter' | 'standard' | 'plus';
export type BillingInterval = 'month' | 'year';

export const MARKETPLACE_PRICES: Record<
  MarketplaceTier,
  { month: number; year: number; setupFee: number }
> = {
  starter: { month: 69, year: 690, setupFee: 0 },
  standard: { month: 149, year: 1490, setupFee: 250 },
  plus: { month: 249, year: 2490, setupFee: 250 },
};

export const MULTI_AGENT_DISCOUNT_RATE = 0.1;
export const MIN_CHECKOUT_QUANTITY = 1;
export const MAX_CHECKOUT_QUANTITY = 20;

export function setupFeeApplies(tier: MarketplaceTier, interval: BillingInterval): boolean {
  return interval === 'month' && MARKETPLACE_PRICES[tier].setupFee > 0;
}

export function estimateCheckoutTotal(
  tier: MarketplaceTier,
  interval: BillingInterval,
  quantity: number,
): { perAgent: number; subtotal: number; discount: number; setupFee: number; total: number } {
  const perAgent = MARKETPLACE_PRICES[tier][interval];
  const subtotal = perAgent * quantity;
  const discount = quantity >= 3 ? subtotal * MULTI_AGENT_DISCOUNT_RATE : 0;
  const setupFee = setupFeeApplies(tier, interval) ? MARKETPLACE_PRICES[tier].setupFee : 0;
  return {
    perAgent,
    subtotal,
    discount,
    setupFee,
    total: subtotal - discount + setupFee,
  };
}

export function formatCad(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat('en-CA', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `CA$${formatted}`;
}

export interface CheckoutSessionSummary {
  id: string;
  status: string | null;
  paymentStatus: string | null;
  customerEmail: string | null;
  amountTotal: number | null;
  currency: string | null;
  metadata: Record<string, string>;
}

async function readError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body.error) return body.error;
  } catch {
    /* non-JSON error body */
  }
  if (res.status === 503) return 'Stripe checkout is not configured yet.';
  return 'Checkout could not be started. Please try again or email us.';
}

export async function startCheckout(input: {
  tier: MarketplaceTier;
  interval: BillingInterval;
  quantity: number;
}): Promise<string> {
  const res = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await readError(res));
  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new Error('Stripe did not return a checkout URL.');
  return data.url;
}

export async function fetchCheckoutSession(sessionId: string): Promise<CheckoutSessionSummary> {
  const res = await fetch(`/api/stripe/checkout-session/${encodeURIComponent(sessionId)}`);
  if (!res.ok) throw new Error(await readError(res));
  return (await res.json()) as CheckoutSessionSummary;
}

export async function openBillingPortal(sessionId: string): Promise<string> {
  const res = await fetch('/api/stripe/portal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });
  if (!res.ok) throw new Error(await readError(res));
  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new Error('Stripe did not return a billing portal URL.');
  return data.url;
}
