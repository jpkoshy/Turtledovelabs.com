import { Database, ListChecks, Mail, ScanText, UserCheck } from 'lucide-react';
import FlowDiagram, { type FlowStep } from '@/components/infographics/flow-diagram';
import SectionHeading from '@/components/infographics/section-heading';

const steps: FlowStep[] = [
  { icon: Mail, title: 'Arrives', detail: 'Email or PDF' },
  { icon: ScanText, title: 'Read', detail: 'Fields extracted' },
  { icon: ListChecks, title: 'Checked', detail: 'Matched to the ERP' },
  { icon: UserCheck, title: 'Approved', detail: 'A person decides', human: true },
  { icon: Database, title: 'Recorded', detail: 'ERP updated, action logged' },
];

export default function WorkedExample() {
  return (
    <section id="example" className="py-24 relative border-t border-border bg-background">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="In Practice" title="One supplier document," accent="start to finish." />
        <FlowDiagram steps={steps} legend={{ system: 'System step', human: 'Human step' }} />
        <p className="mt-4 font-mono text-xs text-muted-foreground">Illustrative workflow, not a client case study.</p>
      </div>
    </section>
  );
}
