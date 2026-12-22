import {
  Briefcase,
  Building2,
  Clapperboard,
  Factory,
  GraduationCap,
  HandHeart,
  HardHat,
  HeartPulse,
  Hotel,
  Landmark,
  RadioTower,
  ShoppingCart,
  Sprout,
  Truck,
  Zap,
} from 'lucide-react';
import { Link } from 'wouter';
import { SectorPhoto } from '@/components/sector-photo';
import { SECTORS } from '@/data/sectors';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';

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
  const list = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState(0);
  function move(direction: number) {
    const el = list.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    const target =
      direction > 0 && el.scrollLeft >= end - 2
        ? 0
        : direction < 0 && el.scrollLeft < 2
          ? end
          : el.scrollLeft + direction * (el.clientWidth + 16);
    el.scrollTo({
      left: target,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return (
    <section id="industries" className="container mx-auto px-6 md:px-12 py-16">
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <p className="font-mono text-primary text-xs uppercase tracking-widest mb-3">15 sectors</p>
          <h2 className="text-3xl md:text-5xl tracking-tight font-bold">AI in your industry</h2>
        </div>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d < 0 ? 'Previous industries' : 'Next industries'}
              onClick={() => move(d)}
              className="border border-border hover:border-primary p-2 md:p-3"
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPosition(el.scrollLeft / (el.scrollWidth - el.clientWidth));
        }}
        className="grid grid-flow-col auto-cols-[86%] sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-2rem)/3)] gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]"
      >
        {sectors.map(({ icon: Icon, name, id }) => (
          <li key={id} className="snap-start">
            <Link
              href={`/industries?sector=${id}`}
              className="relative group isolate flex flex-col justify-end p-6 aspect-[4/5] overflow-hidden focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SectorPhoto
                id={id}
                className="absolute inset-0 -z-20 size-full motion-safe:transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/25 to-transparent" />
              <Icon aria-hidden className="size-7 mb-4" />
              <h3 className="text-2xl tracking-tight font-semibold leading-tight">{name}</h3>
              <span className="text-sm text-slate-200 mt-2">
                {SECTORS.find((s) => s.id === id)?.useCases[0].title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center gap-8">
        <div className="flex-1 h-px bg-border">
          <div className="h-px bg-primary w-1/5" style={{ transform: `translateX(${position * 400}%)` }} />
        </div>
        <Link href="/industries" className="text-primary hover:underline">
          View all industries →
        </Link>
      </div>
    </section>
  );
}
