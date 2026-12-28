import { useEffect, useState } from 'react';
import { Link, useSearch } from 'wouter';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useRouteMeta } from '@/lib/page-meta';
import { trackEvent } from '@/lib/analytics';
import {
  fetchCheckoutSession,
  formatCad,
  openBillingPortal,
  type CheckoutSessionSummary,
} from '@/lib/stripe-checkout';

function formatAmount(amountTotal: number | null, currency: string | null): string | null {
  if (amountTotal === null) return null;
  const major = amountTotal / 100;
  if (!currency || currency.toLowerCase() === 'cad') return formatCad(major);
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(major);
}

export default function CheckoutSuccess() {
  useRouteMeta('/marketplace/checkout/success');
  const search = useSearch();
  const sessionId = new URLSearchParams(search).get('session_id');

  const [session, setSession] = useState<CheckoutSessionSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    setSession(null);
    setLoadError(null);
    if (!sessionId) {
      setLoadError('This confirmation link is missing a checkout session.');
      return;
    }

    let cancelled = false;
    fetchCheckoutSession(sessionId)
      .then((summary) => {
        if (!cancelled) {
          setSession(summary);
          trackEvent('marketplace_checkout_success', {
            tier: summary.metadata.tier ?? '',
            interval: summary.metadata.interval ?? '',
          });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load this checkout session.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const manageBilling = async () => {
    if (!sessionId) return;
    setPortalLoading(true);
    setPortalError(null);
    try {
      trackEvent('marketplace_billing_portal');
      const url = await openBillingPortal(sessionId);
      window.location.href = url;
    } catch (err: unknown) {
      setPortalError(err instanceof Error ? err.message : 'Unable to open the billing portal.');
      setPortalLoading(false);
    }
  };

  const amount = session ? formatAmount(session.amountTotal, session.currency) : null;
  const tier = session?.metadata.tier;
  const interval = session?.metadata.interval;
  const quantity = session?.metadata.quantity;
  const setupFeeApplied = session?.metadata.setupFeeApplied === 'true';
  const confirmed = Boolean(session) && !loadError;

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <Navbar />
      <main className="flex-1">
        <section className="relative pt-36 pb-24 overflow-hidden">
          <div className="absolute inset-0 bg-electric-grid opacity-20 pointer-events-none" />
          <div className="container mx-auto px-6 md:px-12 relative max-w-3xl">
            <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Marketplace checkout</p>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6">
              {confirmed ? (
                <>
                  Subscription <span className="text-gradient">confirmed.</span>
                </>
              ) : loadError ? (
                <>
                  Checkout <span className="text-gradient">could not be confirmed.</span>
                </>
              ) : (
                <>
                  Confirming your <span className="text-gradient">checkout.</span>
                </>
              )}
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-10">
              {confirmed
                ? 'Thank you. Stripe has recorded this checkout. We will follow up by email to schedule setup and handoff.'
                : loadError
                  ? 'We could not load this checkout session. Return to the marketplace or email us if you were charged.'
                  : 'Loading the details Stripe returned for this checkout.'}
            </p>

            <div className="border border-border bg-card/60 p-6 md:p-8 space-y-5">
              {loadError && <p className="text-sm text-destructive">{loadError}</p>}
              {!loadError && !session && <p className="text-sm text-muted-foreground">Loading your checkout details…</p>}
              {session && (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Status</dt>
                    <dd className="mt-1 font-medium capitalize">{session.paymentStatus ?? session.status ?? 'complete'}</dd>
                  </div>
                  {amount && (
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Amount</dt>
                      <dd className="mt-1 font-medium">{amount}</dd>
                    </div>
                  )}
                  {session.customerEmail && (
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Email</dt>
                      <dd className="mt-1 font-medium break-all">{session.customerEmail}</dd>
                    </div>
                  )}
                  {tier && (
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Plan</dt>
                      <dd className="mt-1 font-medium capitalize">
                        {tier}
                        {interval ? ` · ${interval === 'year' ? 'annual' : 'monthly'}` : ''}
                        {quantity ? ` · ${quantity} agent${quantity === '1' ? '' : 's'}` : ''}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Setup fee</dt>
                    <dd className="mt-1 font-medium">{setupFeeApplied ? 'CA$250 applied' : 'Waived'}</dd>
                  </div>
                </dl>
              )}

              {portalError && <p className="text-sm text-destructive">{portalError}</p>}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button onClick={manageBilling} disabled={!confirmed || !sessionId || portalLoading || !!loadError}>
                  {portalLoading ? 'Opening billing…' : 'Manage billing'}
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/marketplace">
                    Back to marketplace <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
