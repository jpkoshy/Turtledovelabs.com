import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import Hero from '@/components/sections/hero';
import Thesis from '@/components/sections/thesis';
import Capabilities from '@/components/sections/capabilities';
import CTA from '@/components/sections/cta';
import WorkedExample from '@/components/sections/worked-example';
import Industries from '@/components/sections/industries';
import HowItWorks from '@/components/sections/how-it-works';
import MarketContext from '@/components/sections/market-context';
import { useRouteMeta } from '@/lib/page-meta';

export default function Home() {
  useRouteMeta('/');
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Thesis />
        <MarketContext />
        <Capabilities />
        <WorkedExample />
        <Industries />
        <HowItWorks />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
