import { CloudUpload, Globe, MessageSquare, ShieldCheck, Target, Workflow } from 'lucide-react';
import SectionHeading from '@/components/infographics/section-heading';
import { cn } from '@/lib/utils';

const columns = [
  {
    title: 'Off-the-shelf AI chat',
    ours: false,
    rows: [
      { icon: Globe, text: 'Trained on general data' },
      { icon: CloudUpload, text: 'Data often goes to a third-party API' },
      { icon: MessageSquare, text: 'Answers in a chat window' },
    ],
  },
  {
    title: 'Turtledove Labs',
    ours: true,
    rows: [
      { icon: Target, text: 'Tuned to your records' },
      { icon: ShieldCheck, text: 'Data stays in your environment' },
      { icon: Workflow, text: 'Work moves forward, with human approval' },
    ],
  },
];

export default function Thesis() {
  return (
    <section id="thesis" className="py-24 relative border-t border-border bg-background z-10">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Our Thesis" title="General AI is a commodity." accent="Specific AI is an unfair advantage." />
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
