import type { ReactNode } from 'react';

/** Blue outline with a label on its top edge: "everything in here stays inside". */
export default function BoundaryBox({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative border border-primary px-4 pb-4 pt-8 sm:px-5 sm:pb-5 bg-background">
      <span className="absolute -top-2.5 left-4 bg-background px-2 font-mono text-xs uppercase tracking-wider text-primary">
        {label}
      </span>
      {children}
    </div>
  );
}
