import { ArrowRight, BrainCircuit, Database, Files, UserCheck } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useContact } from '@/components/contact-provider';
import { trackEvent } from '@/lib/analytics';

const steps = [
  { icon: Files, title: 'Your records', detail: 'Orders, claims, files' },
  { icon: BrainCircuit, title: 'Private AI', detail: 'Read, check, draft' },
  { icon: UserCheck, title: 'Human approval', detail: 'Your team decides' },
  { icon: Database, title: 'System update', detail: 'ERP, CRM or case file' },
];

export default function Hero() {
  const openContact = useContact();
  return (
    <section className="relative isolate overflow-hidden bg-[#030916]">
      <div className="relative isolate md:flex md:items-center md:min-h-[clamp(570px,76svh,850px)]">
        <div className="absolute inset-x-0 bottom-0 h-[50%] md:h-full -z-10">
          <img
            src={`${import.meta.env.BASE_URL}sectors/hero.webp`}
            alt="Robotic arm welding on a factory floor"
            fetchPriority="high"
            className="size-full object-cover object-[73%_center] md:object-[center_54%]"
          />
          <div className="absolute inset-0 bg-linear-to-b from-[#030916] via-transparent to-background/30 md:bg-linear-to-r md:from-[#030916] md:via-[#030916]/45 md:to-transparent" />
          <div className="absolute inset-0 hidden md:block bg-linear-to-b from-background/95 via-transparent to-background/40" />
        </div>
        <div className="container mx-auto px-6 md:px-12 pt-28 pb-[66vw] md:pt-32 md:pb-16">
          <h1 className="text-[clamp(2.2rem,11vw,4rem)] md:text-[clamp(3.2rem,5.8vw,6.7rem)] font-bold tracking-[-.055em] leading-[1.02]">
            Your data.
            <br />
            Your workflows.
            <br />
            <span className="text-gradient-primary">Dependable AI.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg md:text-xl text-slate-200 text-pretty">
            Private AI that runs in your environment. Your team approves every critical decision.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Button className="px-4 text-xs sm:text-sm" onClick={() => openContact('hero')}>
              Book a review <ArrowRight className="ml-3 size-4" />
            </Button>
            <a href="#industries" className="text-sm hover:text-primary underline underline-offset-4">
              Explore solutions
            </a>
          </div>
        </div>
      </div>
      <Link
        href="/architecture"
        aria-label="Explore the architecture behind this workflow"
        onClick={() => trackEvent('architecture_viewed', { location: 'hero' })}
        className="block border-y border-border bg-card/70 hover:bg-card transition-colors"
      >
        <ol className="container mx-auto px-6 md:px-12 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-3 py-7">
          {steps.map(({ icon: Icon, title, detail }, i) => (
            <li key={title} className="relative flex flex-col sm:flex-row gap-2 sm:gap-4 sm:items-center">
              <Icon
                aria-hidden
                className="size-7 text-primary flow-icon"
                style={{ animationDelay: `${i * 0.8}s` }}
              />
              <div>
                <h2 className="font-semibold md:text-lg">{title}</h2>
                <p className="text-xs text-muted-foreground">{detail}</p>
              </div>
              {i < 3 && (
                <ArrowRight aria-hidden className="hidden lg:block size-4 text-primary absolute right-4" />
              )}
            </li>
          ))}
        </ol>
      </Link>
    </section>
  );
}
