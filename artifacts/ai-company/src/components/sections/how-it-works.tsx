import { FlaskConical, GitBranch, Map, Rocket, Target } from 'lucide-react';
import FlowDiagram, { type FlowStep } from '@/components/infographics/flow-diagram';
import SectionHeading from '@/components/infographics/section-heading';

const steps: FlowStep[] = [
  { icon: Map, title: '1. Architecture review', detail: 'Map one workflow and its data. No cost.' },
  { icon: Target, title: '2. Agree on success', detail: 'Set the baseline and target before the build.', human: true },
  { icon: FlaskConical, title: '3. Pilot', detail: 'Time-boxed, one use case, measured.' },
  { icon: GitBranch, title: '4. Your decision', detail: 'Expand only if the pilot proves it.', human: true },
  { icon: Rocket, title: '5. Deployment', detail: 'In your environment, with monitoring and handoff.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 border-t border-border bg-background relative">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="How It Works" title="A bounded path" accent="from problem to production." />
        <FlowDiagram steps={steps} legend={{ system: 'We do the work', human: 'You decide with us' }} />
      </div>
    </section>
  );
}
