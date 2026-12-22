import { CloudUpload, Globe, MessageSquare, ShieldCheck, Target, Workflow } from 'lucide-react';
import SectionHeading from '@/components/infographics/section-heading';
import { cn } from '@/lib/utils';

const columns = [
  {
    title: 'Manual process',
    ours: false,
    rows: [
      { icon: Globe, text: 'Rekey invoice details' },
      { icon: CloudUpload, text: 'Look up purchase orders' },
      { icon: MessageSquare, text: 'Email exceptions for review' },
    ],
  },
  {
    title: 'With private AI',
    ours: true,
    rows: [
      { icon: Target, text: 'Extract invoice fields' },
      { icon: ShieldCheck, text: 'Match records inside your system' },
      { icon: Workflow, text: 'Flag exceptions for human approval' },
    ],
  },
];

export default function Thesis() {
  return (
    <section id="thesis" className="py-14 relative border-t border-border bg-background z-10">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Our thesis · Illustrative comparison" title="One invoice." accent="Two ways to process it." />
        <div className="grid md:grid-cols-2 gap-6">
          {columns.map((column) => (
            <div key={column.title} className={cn('border bg-card p-6 md:p-7', column.ours ? 'border-primary' : 'border-border')}>
              <h3 className="text-xl font-semibold mb-5">{column.title}</h3>
              <ul>
                {column.rows.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-4 border-t border-border py-3.5 text-lg leading-snug">
                    <Icon aria-hidden="true" className={cn('w-5 h-5 shrink-0', column.ours ? 'text-primary' : 'text-muted-foreground')} />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
