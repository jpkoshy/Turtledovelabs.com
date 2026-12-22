import { Link } from 'wouter';
import { ArrowRight, Check, Shield, Target, UserCheck } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useRouteMeta } from '@/lib/page-meta';
import { SECTORS } from '@/data/sectors';
import { mailtoHref } from '@/lib/contact';

const principles = [
  {
    icon: Shield,
    tag: 'P.01',
    title: 'Your data stays where you put it.',
    body: 'We build inside your infrastructure rather than routing your information through someone else’s. Your data is the advantage; it should not leave the building to be useful.',
    practice: [
      'Deployed in your VPC, on bare metal, or air-gapped',
      'Designed to avoid third-party AI APIs where your posture requires it',
      'Access follows the permissions you already govern',
    ],
  },
  {
    icon: Target,
    tag: 'P.02',
    title: 'Prove it small before scaling it.',
    body: 'Every engagement begins with one bottleneck you can name and a result you can check. If the pilot does not earn its next step, there should be no next step.',
    practice: [
      'One real use case, one bounded timeline',
      'Success criteria agreed before the build starts',
      'Expansion only after the pilot is reviewed',
    ],
  },
  {
    icon: UserCheck,
    tag: 'P.03',
    title: 'A person stays accountable.',
    body: 'Agents can observe, reason and execute multi-step work. They should not quietly own consequential decisions. We design the checkpoints so your people approve what matters.',
    practice: [
      'Human approval gates on high-stakes actions',
      'Monitoring once the system is in production',
      'Handoff documentation your team can operate from',
    ],
  },
];

const approach = [
  { n: '01', title: 'Architecture Review', body: 'A working session to map workflows, data sources and the specific bottleneck. No cost, no commitment.' },
  { n: '02', title: 'Pilot', body: 'A scoped, time-boxed build against one real use case to prove the approach.' },
  { n: '03', title: 'Deployment', body: 'The proven pilot moves into production, with monitoring and handoff documentation.' },
];

const bring = [
  'Your sector and the workflow, decision or document set slowing your team down',
  'Where the relevant data lives today, and who owns it',
  'Constraints we must design around: residency, network, review requirements',
  'What a useful result would look like to the people who sign off',
];

export default function About() {
  useRouteMeta('/about');

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <Navbar />
      <main id="main" className="flex-1">
        <section aria-labelledby="about-title" className="relative pt-40 pb-24 md:pt-48 md:pb-32 overflow-hidden">
          <div className="absolute inset-0 bg-electric-grid opacity-40 pointer-events-none" />
          <div className="container mx-auto px-6 md:px-12 relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p aria-hidden="true" className="font-mono text-primary text-xs uppercase tracking-widest mb-8">Turtledove Labs</p>
              <h1 id="about-title" className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95]">
                About <span className="text-gradient">Us</span>
              </h1>
            </div>
            <div className="lg:col-span-7 space-y-8 lg:pt-14">
              <p className="text-2xl md:text-3xl font-medium leading-snug tracking-tight">
                Turtledove Labs was shaped by a group of University of Waterloo alumni and a belief that strong ideas should work in the real world.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We bring a builder's mindset to enterprise AI: understand the problem, work with the data and systems a business already has, and create technology that performs reliably in practice. That means designing custom models and agent systems around each organization's workflows, with privacy and control built in from the start.
              </p>
              <p className="text-lg leading-relaxed border-l-2 border-primary pl-6">
                Our goal is simple: help teams turn complex, repetitive work into dependable systems they can trust and operate themselves.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="principles-title" className="py-28 md:py-36 border-t border-border">
          <div className="container mx-auto px-6 md:px-12">
            <div className="mb-16 max-w-3xl">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">01 · Operating principles</p>
              <h2 id="principles-title" className="text-3xl md:text-5xl font-bold tracking-tight">Three commitments we hold every engagement to.</h2>
            </div>
            <ol className="space-y-px bg-border border border-border">
              {principles.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.tag} className="bg-background grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 md:p-12">
                    <div className="lg:col-span-1 flex lg:flex-col items-center lg:items-start gap-4">
                      <div className="w-12 h-12 flex items-center justify-center border border-primary/30 bg-primary/5">
                        <Icon aria-hidden="true" className="w-5 h-5 text-primary" />
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{item.tag}</span>
                    </div>
                    <div className="lg:col-span-6">
                      <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">{item.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{item.body}</p>
                    </div>
                    <div className="lg:col-span-5 lg:border-l lg:border-border lg:pl-8">
                      <p className="font-mono text-xs uppercase tracking-widest text-primary mb-4">In practice</p>
                      <ul className="space-y-3 font-mono text-sm">
                        {item.practice.map((line) => (
                          <li key={line} className="flex gap-3">
                            <Check aria-hidden="true" className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section aria-labelledby="sectors-title" className="py-28 border-t border-border">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">02 · Where we apply it</p>
              <h2 id="sectors-title" className="text-3xl md:text-4xl font-bold tracking-tight mb-6">Different systems of record. The same engineering discipline.</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                A utility's work orders, an insurer's claim files and a school's policy handbook look nothing alike. What carries across is the method: learn the operation first, work from the records you already keep, keep qualified people on the decisions, and measure the pilot against criteria agreed up front.
              </p>
              <p className="font-mono text-xs text-muted-foreground leading-relaxed mb-8">
                Sector examples are illustrative patterns, not client case studies.
              </p>
              <Link href="/industries" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary hover:underline underline-offset-8">
                Explore all 15 sectors <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Link>
            </div>
            <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-px bg-border border border-border">
              {SECTORS.map((sector) => (
                <li key={sector.id} className="bg-background p-4 flex gap-3 items-baseline">
                  <span className="font-mono text-[10px] text-muted-foreground w-9 shrink-0">{sector.code}</span>
                  <span className="text-sm">{sector.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="approach-title" className="py-28 md:py-32 border-t border-border bg-card/40">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">03 · Approach</p>
              <h2 id="approach-title" className="text-3xl md:text-4xl font-bold tracking-tight mb-6">A bounded path from problem to production.</h2>
              <p className="text-muted-foreground leading-relaxed mb-8">Each stage has a clear exit. You decide whether to continue with evidence in hand, not on a promise.</p>
              <a href="/#how-it-works" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary hover:underline underline-offset-8">
                Full process on the homepage <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </a>
            </div>
            <ol className="lg:col-span-8 relative">
              <span aria-hidden="true" className="absolute left-[1.15rem] top-3 bottom-3 w-px bg-gradient-to-b from-primary via-primary/40 to-transparent" />
              {approach.map((step) => (
                <li key={step.n} className="relative pl-16 pb-12 last:pb-0">
                  <span className="absolute left-0 top-0 w-10 h-10 flex items-center justify-center border border-primary bg-background font-mono text-xs text-primary">{step.n}</span>
                  <h3 className="text-2xl font-bold mb-2">{step.title}</h3>
                  <p className="font-mono text-sm text-muted-foreground leading-relaxed max-w-xl">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="next-title" className="py-28 md:py-36 border-t border-border">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 border border-border bg-background/70">
            <div className="p-8 md:p-14 border-b lg:border-b-0 lg:border-r border-border">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">04 · Next step</p>
              <h2 id="next-title" className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Start with an architecture review.</h2>
              <p className="text-muted-foreground leading-relaxed mb-10">
                One working session. We map your workflows and data, name the bottleneck, and tell you plainly whether a pilot makes sense. No cost, no commitment.
              </p>
              <Button size="lg" asChild>
                <a href={mailtoHref('Architecture Review')}>
                  Book an Architecture Review <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
            <div className="p-8 md:p-14 bg-card/50">
              <p className="font-mono text-xs uppercase tracking-widest text-primary mb-6">Useful to bring</p>
              <ul className="space-y-5">
                {bring.map((item, index) => (
                  <li key={item} className="flex gap-4">
                    <span className="font-mono text-xs text-muted-foreground mt-1 w-6 shrink-0">{String(index + 1).padStart(2, '0')}</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
