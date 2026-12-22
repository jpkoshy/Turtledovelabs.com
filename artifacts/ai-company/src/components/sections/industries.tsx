import {
  Briefcase, Building2, Clapperboard, Factory, GraduationCap, HandHeart, HardHat, HeartPulse,
  Hotel, Landmark, RadioTower, ShoppingCart, Sprout, Truck, Zap,
} from 'lucide-react';
import SectionHeading from '@/components/infographics/section-heading';

const sectors = [
  { icon: Sprout, name: 'Agriculture and food' },
  { icon: Zap, name: 'Energy and utilities' },
  { icon: Factory, name: 'Materials and manufacturing' },
  { icon: HardHat, name: 'Construction and real estate' },
  { icon: ShoppingCart, name: 'Consumer goods and retail' },
  { icon: Truck, name: 'Transportation and logistics' },
  { icon: RadioTower, name: 'Technology and telecom' },
  { icon: Landmark, name: 'Financial services' },
  { icon: HeartPulse, name: 'Healthcare and life sciences' },
  { icon: Clapperboard, name: 'Media and entertainment' },
  { icon: Hotel, name: 'Hospitality and travel' },
  { icon: GraduationCap, name: 'Education' },
  { icon: Briefcase, name: 'Professional services' },
  { icon: Building2, name: 'Government and public services' },
  { icon: HandHeart, name: 'Nonprofit and social impact' },
];

export default function Industries() {
  return (
    <section id="industries" className="py-24 relative border-t border-border bg-background/50">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Industries" title="Fifteen sectors." accent="Where does the work pile up?" />
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px bg-border border border-border">
          {sectors.map(({ icon: Icon, name }) => (
            <li key={name} className="bg-background p-5 last:col-span-2 md:last:col-span-1">
              <Icon aria-hidden="true" className="w-6 h-6 text-primary mb-4" />
              <span className="block leading-tight">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
