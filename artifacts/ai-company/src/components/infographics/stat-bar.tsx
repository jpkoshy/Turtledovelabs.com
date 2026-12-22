import { cn } from '@/lib/utils';

type StatBarProps = {
  label: string;
  /** Percentage from 0 to 100; the bar is drawn to this scale. */
  value: number;
  /** Text shown beside the bar when it differs from the value, e.g. "40%+". */
  display?: string;
  /** Grey comparison bar instead of the highlighted blue one. */
  muted?: boolean;
};

export default function StatBar({ label, value, display, muted }: StatBarProps) {
  return (
    <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center sm:gap-4">
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2.5 border-l border-muted-foreground/40 py-1.5">
        {/* 5rem is reserved so the value still fits beside a 100% bar. */}
        <div
          aria-hidden="true"
          className={cn('stat-fill h-5 rounded-r', muted ? 'bg-muted-foreground/60' : 'bg-primary')}
          style={{ width: `calc((100% - 5rem) * ${value / 100})` }}
        />
        <span className="text-2xl font-semibold leading-none">{display ?? `${value}%`}</span>
      </div>
    </div>
  );
}
