import { Fragment } from 'react';
import { ArrowDown, ArrowRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type FlowStep = {
  icon: LucideIcon;
  title: string;
  detail?: string;
  tags?: string[];
  /** Marks a step where a person decides. */
  human?: boolean;
};

type FlowDiagramProps = {
  steps: FlowStep[];
  /** "row" runs left to right on large screens and stacks below that; "column" always stacks. */
  direction?: 'row' | 'column';
  legend?: { system: string; human: string };
};

export default function FlowDiagram({ steps, direction = 'row', legend }: FlowDiagramProps) {
  const row = direction === 'row';
  return (
    <>
      <ol className={cn('flow-track flex flex-col', row && 'lg:flex-row')}>
        {steps.map(({ icon: Icon, title, detail, tags, human }, i) => (
          <Fragment key={title}>
            {i > 0 && (
              <li aria-hidden="true" className={cn('flex items-center justify-center text-muted-foreground', row ? 'h-9 lg:h-auto lg:w-9 shrink-0' : 'h-8')}>
                <ArrowDown className={cn('w-4 h-4', row && 'lg:hidden')} />
                {row && <ArrowRight className="w-4 h-4 hidden lg:block" />}
              </li>
            )}
            <li
              className={cn(
                'flex gap-4 border bg-card p-4 min-w-0',
                row && 'lg:flex-1 lg:flex-col lg:p-4 [overflow-wrap:anywhere]',
                human ? 'border-foreground' : 'border-muted-foreground/30',
              )}
            >
              <Icon aria-hidden="true" className={cn('w-6 h-6 shrink-0', human ? 'text-foreground' : 'text-primary')} />
              <div className="min-w-0">
                <p className="text-lg font-semibold leading-tight">{title}</p>
                {detail && <p className="mt-1.5 font-mono text-xs leading-relaxed text-muted-foreground">{detail}</p>}
                {tags && (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <li key={tag} className="border border-muted-foreground/30 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          </Fragment>
        ))}
      </ol>
      {legend && (
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="w-3.5 h-3.5 border border-muted-foreground/50" />
            {legend.system}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="w-3.5 h-3.5 border border-foreground" />
            {legend.human}
          </li>
        </ul>
      )}
    </>
  );
}
