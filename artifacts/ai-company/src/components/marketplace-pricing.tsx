import { ArrowRight, Check } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { mailtoHref } from '@/lib/contact';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const TIERS = [
  {
    id: 'starter',
    features: ['Drafts and summaries', 'One ready-made agent', 'Updates and email support'],
    name: 'Starter',
    price: 'CA$69',
    cadence: 'per agent / month',
    annual: 'or CA$690 per agent / year',
    popular: false,
    description:
      'For small teams that want help with one simple drafting or summarizing job. Includes one ready-made agent, a monthly usage allowance, updates to the agent, and email support. No setup fee for agents that need no configuration.',
  },
  {
    id: 'standard',
    features: ['Everything in Starter', 'Documents and quotes', 'Custom templates and higher usage'],
    name: 'Standard',
    price: 'CA$149',
    cadence: 'per agent / month',
    annual: 'or CA$1,490 per agent / year',
    popular: true,
    description:
      'For IT consultants, MSPs and SMEs that draft documents or quotes regularly. Everything in Starter, with a larger monthly allowance and setup for your templates and formats. Setup CA$250 one-time, waived on annual plans.',
  },
  {
    id: 'plus',
    features: ['Everything in Standard', 'After-hours calls and texts', 'Multi-step workflows'],
    name: 'Plus',
    price: 'CA$249',
    cadence: 'per agent / month',
    annual: 'or CA$2,490 per agent / year',
    popular: false,
    description:
      'For businesses that need calls and texts answered after hours, or agents that handle several steps. Everything in Standard, plus after-hours call and text handling. Setup CA$250 one-time, waived on annual plans.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'No-cost architecture review.',
    body: 'We look at your work, your systems and the job you want an agent to do. No cost, no commitment.',
  },
  {
    number: '02',
    title: '30-day pilot.',
    body: 'Try one agent on one real use case, measured against what we agree at the start.',
  },
  {
    number: '03',
    title: 'Subscribe.',
    body: "Keep the agent monthly or annually, and add more agents when you're ready.",
  },
];

const FAQS = [
  {
    id: 'pricing-set',
    question: 'How is marketplace pricing set?',
    answer: 'Each agent has a monthly price based on the work it does: Starter, Standard or Plus.',
  },
  {
    id: 'setup-fee',
    question: 'Is there a setup fee?',
    answer:
      'Some agents need setup for your templates, price lists or phone rules. Setup is CA$250 one-time and is waived on annual plans. Agents that need no configuration have no setup fee.',
  },
  {
    id: 'usage-allowance',
    question: 'What happens if we use more than our monthly allowance?',
    answer:
      'The agent pauses until your allowance resets, unless you choose to allow extra usage. You set a monthly limit, so there are no surprise bills.',
  },
  {
    id: 'annual-payment',
    question: 'Can we pay annually?',
    answer: 'Yes. Annual plans cost the same as 10 monthly payments, and setup is waived.',
  },
  {
    id: 'own-environment',
    question: 'Can we run an agent in our own environment?',
    answer:
      'Yes, where the agent supports it. You can add private deployment to a subscription, or buy a private license once and pay annual maintenance.',
  },
  {
    id: 'resell',
    question: 'Can IT consultants and MSPs resell agents to their clients?',
    answer:
      'Yes, through our white-label partner pricing. Partners offer selected agents under their own brand and set their own client prices.',
  },
];

export default function MarketplacePricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="marketplace-pricing-heading"
      className="border-t border-border bg-background "
    >
      <div className="container mx-auto px-6 md:px-12 py-10 space-y-8 min-w-0">
        <div className="max-w-3xl">
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-4">Marketplace pricing</p>
          <h2
            id="marketplace-pricing-heading"
            className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.08] mb-6"
          >
            Choose your agent plan.
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            Per agent, in Canadian dollars before tax. Pay annually for the price of 10 months.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <Card
              key={tier.id}
              className={cn(
                'rounded-none flex flex-col border shadow-none bg-card/60 min-w-0',
                tier.popular ? 'border-primary bg-card ring-1 ring-primary/40' : 'border-border',
              )}
            >
              <CardHeader className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-xl font-bold">{tier.name}</CardTitle>
                  {tier.popular && (
                    <span className="font-mono text-[11px] uppercase tracking-widest bg-primary text-primary-foreground px-2.5 py-1">
                      Most popular
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-3xl md:text-4xl font-bold tracking-tight">{tier.price}</span>
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {tier.cadence}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-primary mt-1.5">({tier.annual})</p>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3 mb-5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check aria-hidden className="text-primary size-4 mt-1 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  {tier.id === 'starter'
                    ? 'No setup fee if no configuration is needed.'
                    : 'CA$250 setup, waived on annual plans.'}
                </p>
                <details className="mt-3 text-sm text-muted-foreground">
                  <summary className="text-sky-300">Plan details</summary>
                  <p className="mt-2">{tier.description}</p>
                </details>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant={tier.popular ? 'default' : 'outline'} asChild>
                  <a
                    href={mailtoHref(`Marketplace agent inquiry: ${tier.name}`)}
                    onClick={() => trackEvent('marketplace_pricing_inquiry', { tier: tier.id })}
                  >
                    Ask about {tier.name} <ArrowRight className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          <p className="font-mono text-xs text-muted-foreground leading-relaxed">
            Each agent includes a monthly usage allowance; if you go over it, the agent pauses until the next month
            unless you choose to allow extra usage up to a limit you set.
          </p>
          <p className="border-l-2 border-primary bg-card/60 px-4 py-3 text-sm font-medium">
            Save 10% on three or more agents.
          </p>
        </div>

        <details className="border-y border-border py-5">
          <summary className="text-xl font-semibold">Private deployment and white-label pricing</summary>
          <div className="grid gap-6 md:grid-cols-2 mt-6">
            <Card className="rounded-none border-border bg-card/60 shadow-none min-w-0">
              <CardHeader>
                <CardTitle className="text-xl md:text-2xl font-bold leading-snug">
                  Prefer to run your agents yourself?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Marketplace agents can be deployed on-prem or in your private cloud, so your information stays in
                  your environment. Private subscription: your agent price plus CA$99 per month, with a one-time
                  private setup of CA$1,500. Private license: buy the agent once, from CA$4,900, with annual
                  maintenance and updates at 20% of the license price. Air-gapped deployment is quoted during the
                  architecture review.
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-none border-border bg-card/60 shadow-none flex flex-col min-w-0">
              <CardHeader>
                <CardTitle className="text-xl md:text-2xl font-bold leading-snug">
                  IT consultants and MSPs: offer agents under your own brand.
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Partners can offer selected marketplace agents to their own clients under their own name, for a
                  partner fee of CA$199 per month plus CA$79 per client per month for a Standard documentation
                  agent. You set the price you charge your clients.
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="h-auto whitespace-normal text-left" asChild>
                  <a
                    href={mailtoHref('White-label partnership inquiry')}
                    onClick={() => trackEvent('marketplace_pricing_inquiry', { tier: 'white_label_partner' })}
                  >
                    Talk about white-label partnership <ArrowRight className="w-4 h-4 ml-2 shrink-0" />
                  </a>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </details>

        <div>
          <h3 className="font-mono text-primary text-xs uppercase tracking-widest mb-6">How to start</h3>
          <ol className="grid gap-px bg-border border border-border md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.number} className="bg-card/60 p-6 flex flex-col gap-3">
                <span className="font-mono text-primary text-sm">{step.number}</span>
                <p className="text-lg font-bold leading-snug">{step.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Pricing FAQ</h3>
          <Accordion
            type="single"
            collapsible
            className="border border-border bg-card/40 px-6 divide-y divide-border"
          >
            {FAQS.map((item) => (
              <AccordionItem key={item.id} value={item.id} className="border-b-0">
                <AccordionTrigger className="py-5 text-base font-semibold hover:no-underline hover:text-primary">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-5">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="border border-primary/40 bg-card/70 p-5 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">Not sure which agent fits?</h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              Book a no-cost architecture review and we'll help you choose, with no commitment.
            </p>
          </div>
          <Button size="lg" className="shrink-0" asChild>
            <a
              href={mailtoHref('Architecture Review')}
              onClick={() => trackEvent('marketplace_pricing_inquiry', { tier: 'architecture_review' })}
            >
              Book a review <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
