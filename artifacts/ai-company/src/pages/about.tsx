import { Link } from 'wouter';
import { ArrowRight, Check, Shield, Target, UserCheck } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useRouteMeta } from '@/lib/page-meta';
import Industries from '@/components/sections/industries';
import { SectorPhoto } from '@/components/sector-photo';
import { MapPin } from 'lucide-react';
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
  {
    n: '01',
    title: 'Architecture Review',
    body: 'A working session to map workflows, data sources and the specific bottleneck. No cost, no commitment.',
  },
  { n: '02', title: 'Pilot', body: 'A scoped, time-boxed build against one real use case to prove the approach.' },
  {
    n: '03',
    title: 'Deployment',
    body: 'The proven pilot moves into production, with monitoring and handoff documentation.',
  },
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
        <section
          aria-labelledby="about-title"
          className="container mx-auto px-6 md:px-12 pt-32 pb-14 grid lg:grid-cols-2 gap-10 items-center"
        >
          <div>
            <p className="font-mono text-sm uppercase tracking-widest text-primary mb-5">About Turtledove Labs</p>
            <h1 id="about-title" className="text-5xl md:text-6xl font-bold tracking-tight">
              Built for the people <span className="text-gradient-primary">doing the work.</span>
            </h1>
            <p className="text-xl mt-6 text-slate-300">
              Shaped by University of Waterloo alumni, we build private AI around the tools your team already uses.
            </p>
            <ol className="border-l border-primary/50 mt-8 ml-2 space-y-6">
              {[
                'Waterloo engineering roots',
                'Private AI for operations teams',
                'Workflow examples across 15 sectors',
              ].map((text) => (
                <li key={text} className="flex gap-4 items-center">
                  <span className="size-3 -ml-1.5 rounded-full bg-primary" />
                  {text}
                </li>
              ))}
            </ol>
          </div>
          <figure className="relative">
            <SectorPhoto eager id="campus" className="w-full aspect-[5/4]" />
            <figcaption className="absolute bottom-0 flex items-center gap-2 px-4 py-3 bg-background/90 text-sm">
              <MapPin className="text-primary size-4" />
              Waterloo, Ontario · Canada <span className="text-muted-foreground">/ Illustration</span>
            </figcaption>
          </figure>
        </section>
        <section className="container mx-auto px-6 md:px-12 py-12">
          <h2 className="text-4xl font-bold tracking-tight mb-8">Our principles</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {principles.map(({ icon: Icon, title, body, practice }) => (
              <details key={title} className="p-6 bg-card border border-border">
                <summary className="text-xl font-semibold">
                  <Icon className="inline size-8 mr-2 text-primary" />
                  {title}
                </summary>
                <p className="text-muted-foreground my-5">{body}</p>
                <ul>
                  {practice.map((text) => (
                    <li key={text} className="flex gap-2 mt-3 text-sm">
                      <Check className="text-primary size-4 shrink-0" />
                      {text}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
        <Industries />
        <section className="container mx-auto px-6 md:px-12 py-12">
          <Link href="/#how-it-works" className="text-3xl font-semibold hover:text-primary">
            Our approach →
          </Link>
          <ol className="grid sm:grid-cols-3 mt-8 gap-6">
            {approach.map((step) => (
              <li key={step.n} className="border-t border-primary pt-4">
                <span className="font-mono text-primary">{step.n}</span>
                <h3 className="text-xl my-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="next-title" className="py-14 border-t border-border">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 border border-border bg-background/70">
            <div className="p-5 md:p-10 border-b lg:border-b-0 lg:border-r border-border">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Next step</p>
              <h2 id="next-title" className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                Start with an architecture review.
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-10">
                One working session. We map your workflows and data, name the bottleneck, and tell you plainly
                whether a pilot makes sense. No cost, no commitment.
              </p>
              <Button size="lg" asChild>
                <a href={mailtoHref('Architecture Review')}>
                  Book a review <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
            <div className="p-5 md:p-10 bg-card/50">
              <p className="font-mono text-xs uppercase tracking-widest text-primary mb-6">Useful to bring</p>
              <ul className="space-y-5">
                {bring.map((item, index) => (
                  <li key={item} className="flex gap-4">
                    <span className="font-mono text-xs text-muted-foreground mt-1 w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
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
