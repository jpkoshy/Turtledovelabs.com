import { Activity, BrainCircuit, ChevronDown, Plug, Search, Workflow } from 'lucide-react';
import { Link } from 'wouter';
import BoundaryBox from '@/components/infographics/boundary-box';
import SectionHeading from '@/components/infographics/section-heading';

// Listed top to bottom, so the client's own systems sit at the base of the stack.
const layers = [
  {
    icon: Workflow,
    title: 'Agents',
    summary: 'Do the steps, then ask for approval',
    practice:
      'Supplier documents are read, checked against the ERP and queued for a person, instead of re-keyed by hand.',
    node: 'agents',
  },
  {
    icon: Activity,
    title: 'Forecasts',
    summary: 'Flag exceptions for review',
    practice:
      'An exceptions list for the morning shift, designed to surface issues earlier; whether it does is measured in the pilot.',
    node: 'streams',
  },
  {
    icon: BrainCircuit,
    title: 'Models',
    summary: 'Learn your terms, codes and formats',
    practice:
      'A model that reads your part numbers, policy codes or lot IDs the way your staff do, evaluated against your own examples.',
    node: 'training',
  },
  {
    icon: Search,
    title: 'Search',
    summary: 'Finds the right record and cites the page',
    practice:
      "A planner asks for an asset's last three failures; an adjuster asks what a policy covers. Each answer points to the source page.",
    node: 'vectorstore',
  },
  {
    icon: Plug,
    title: 'Your systems',
    summary: 'Connects by API to your ERP, CMMS or case tool',
    practice: 'Results show up where your team already works, rather than in yet another tool to learn.',
    node: 'api',
  },
];

export default function Capabilities() {
  return (
    <section id="capabilities" className="py-14 relative border-t border-border bg-background/50">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Platform" title="Inside the" accent="AI platform." />
        <div className="grid lg:grid-cols-[2fr_3fr] gap-6">
          <Link
            href="/architecture"
            className="relative group isolate flex items-end overflow-hidden min-h-56 p-6"
          >
            <img
              src={`${import.meta.env.BASE_URL}sectors/technology-telecom.webp`}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-black to-transparent" />
            <span className="text-xl font-semibold group-hover:text-primary">Explore the architecture →</span>
          </Link>
          <BoundaryBox label="VPC, on-prem or air-gapped">
            <div className="grid gap-2">
              {layers.map(({ icon: Icon, title, summary, practice, node }) => (
                <details key={node} className="group border border-border bg-card open:border-primary/50">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-4 hover:bg-secondary/40 [&::-webkit-details-marker]:hidden">
                    <Icon aria-hidden="true" className="w-6 h-6 shrink-0 text-primary" />
                    <span className="grid flex-1 gap-1 md:grid-cols-[8rem_1fr] md:items-center">
                      <span className="text-lg font-semibold">{title}</span>
                      <span className="font-mono text-sm text-muted-foreground">{summary}</span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="w-4 h-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="px-4 pb-5 pl-14 md:pl-14 max-w-4xl">
                    <p className="leading-relaxed">{practice}</p>
                    <Link
                      href={`/architecture?node=${node}`}
                      className="mt-3 inline-block font-mono text-xs text-primary hover:underline"
                    >
                      See {title.toLowerCase()} in the architecture →
                    </Link>
                  </div>
                </details>
              ))}
            </div>
          </BoundaryBox>
        </div>
      </div>
    </section>
  );
}
