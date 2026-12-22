import { BrainCircuit, ChevronRight, Database, Files, UserCheck } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useContact } from '@/components/contact-provider';
import BoundaryBox from '@/components/infographics/boundary-box';
import FlowDiagram, { type FlowStep } from '@/components/infographics/flow-diagram';
import { trackEvent } from '@/lib/analytics';
import { SITE_CONFIG } from '@/lib/site-config';
import heroBg from '../../../attached_assets/generated_images/hero-bg.jpg';
import heroBgWebp from '../../../attached_assets/generated_images/hero-bg.webp';

const steps: FlowStep[] = [
  { icon: Files, title: 'Your records', tags: ['work orders', 'claims', 'batch records', 'RFIs'] },
  { icon: BrainCircuit, title: 'Private AI', detail: 'reads, checks, drafts' },
  { icon: UserCheck, title: 'Your people approve', human: true },
  { icon: Database, title: 'Your system is updated', tags: ['ERP', 'CMMS', 'case tool'] },
];

export default function Hero() {
  const openContact = useContact();

  return (
    <section className="relative min-h-[100dvh] flex items-center pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <picture>
          <source srcSet={heroBgWebp} type="image/webp" />
          <img
            src={heroBg}
            alt=""
            width={1024}
            height={1024}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover opacity-40"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/90 to-background" />
        <div className="absolute inset-0 bg-electric-grid opacity-30 mix-blend-overlay" />
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
        <div>
          <p className="font-mono text-xs text-primary uppercase tracking-widest mb-6">Private AI for real operations</p>
          <h1 className="text-5xl md:text-7xl lg:text-6xl xl:text-7xl font-bold tracking-tighter leading-[1.05] mb-7">
            Your data. <br />
            Your workflows. <br />
            <span className="text-gradient-primary">Dependable AI.</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground font-mono max-w-xl mb-9 leading-relaxed">
            We build private AI on the records your business already runs on. It works inside your environment, and your people approve what matters.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start gap-4">
            <Button size="lg" className="group w-full sm:w-auto px-4 sm:px-8" onClick={() => openContact('hero')}>
              Book an Architecture Review
              <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/architecture" onClick={() => trackEvent('architecture_viewed', { location: 'hero' })}>
                View Architecture →
              </Link>
            </Button>
          </div>
        </div>

        <div>
          <BoundaryBox label="Your environment">
            <FlowDiagram steps={steps} direction="column" />
          </BoundaryBox>
          {SITE_CONFIG.location && (
            <p className="hidden lg:block mt-4 text-right font-mono text-[10px] text-muted-foreground">
              LAT: {SITE_CONFIG.location.lat} · LNG: {SITE_CONFIG.location.lng} · BASE: {SITE_CONFIG.location.city.toUpperCase()}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
