import {
  Briefcase, Building2, Clapperboard, Factory, GraduationCap, HandHeart, HardHat, HeartPulse,
  Hotel, Landmark, RadioTower, ShoppingCart, Sprout, Truck, Zap,
} from 'lucide-react';
import { Link } from 'wouter';
import SectionHeading from '@/components/infographics/section-heading';

const sectors = [
  { icon: Sprout, name: 'Agriculture and food', id: 'agriculture-food' },
  { icon: Zap, name: 'Energy and utilities', id: 'energy-utilities' },
  { icon: Factory, name: 'Materials and manufacturing', id: 'materials-manufacturing' },
  { icon: HardHat, name: 'Construction and real estate', id: 'construction-real-estate' },
  { icon: ShoppingCart, name: 'Consumer goods and retail', id: 'consumer-retail' },
  { icon: Truck, name: 'Transportation and logistics', id: 'transportation-logistics' },
  { icon: RadioTower, name: 'Technology and telecom', id: 'technology-telecom' },
  { icon: Landmark, name: 'Financial services', id: 'financial-services' },
  { icon: HeartPulse, name: 'Healthcare and life sciences', id: 'healthcare-life-sciences' },
  { icon: Clapperboard, name: 'Media and entertainment', id: 'media-entertainment' },
  { icon: Hotel, name: 'Hospitality and travel', id: 'hospitality-travel' },
  { icon: GraduationCap, name: 'Education', id: 'education' },
  { icon: Briefcase, name: 'Professional services', id: 'professional-services' },
  { icon: Building2, name: 'Government and public services', id: 'government-public' },
  { icon: HandHeart, name: 'Nonprofit and social impact', id: 'nonprofit-social-impact' },
];

export default function Industries() {
  return (
    <section id="industries" className="py-24 relative border-t border-border bg-background/50">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Industries" title="Fifteen sectors." accent="Where does the work pile up?" />
        <p className="text-muted-foreground leading-relaxed max-w-3xl mb-10">
          Each sector tab on the industries page shows illustrative use cases, source systems, a bounded pilot and the decisions that stay with people.
        </p>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px bg-border border border-border">
          {sectors.map(({ icon: Icon, name, id }) => (
            <li key={name} className="bg-background last:col-span-2 md:last:col-span-1">
              <Link href={`/industries?sector=${id}`} className="block p-5 hover:bg-card transition-colors">
                <Icon aria-hidden="true" className="w-6 h-6 text-primary mb-4" />
                <span className="block leading-tight">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
