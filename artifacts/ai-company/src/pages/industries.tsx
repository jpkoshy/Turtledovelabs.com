import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from 'wouter';
import { AlertTriangle, ArrowRight, Database, Search, Shield, Target } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useRouteMeta } from '@/lib/page-meta';
import { SECTORS, type Sector } from '@/data/sectors';
import { SECTOR_WORKFLOWS, type SectorWorkflow, type StageKind } from '@/data/workflows';
import { mailtoHref } from '@/lib/contact';
import { cn } from '@/lib/utils';

const STAGE_LABEL: Record<StageKind, string> = {
  data: 'Data',
  ai: 'AI',
  human: 'Human',
  action: 'Action',
  measure: 'Measurement',
};

function matchesSector(sector: Sector, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [sector.name, sector.short, sector.challenge, ...sector.subsectors].join(' ').toLowerCase().includes(q);
}

export default function Industries() {
  useRouteMeta('/industries');
  const search = useSearch();
  const requested = new URLSearchParams(search).get('sector');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(() => SECTORS.find((s) => s.id === requested)?.id ?? SECTORS[0].id);
  const tablistRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (requested && SECTORS.some((s) => s.id === requested)) {
      setQuery('');
      setSelectedId(requested);
    }
  }, [requested]);

  const visible = useMemo(() => SECTORS.filter((sector) => matchesSector(sector, query)), [query]);
  const selected = visible.find((sector) => sector.id === selectedId) ?? visible[0];
  const workflow = selected ? SECTOR_WORKFLOWS[selected.id] : undefined;

  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    let next = -1;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(visible.length - 1, index + 1);
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0, index - 1);
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = visible.length - 1;
    if (next < 0) return;
    event.preventDefault();
    setSelectedId(visible[next].id);
    tablistRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <Navbar />
      <main id="main" className="flex-1">
        <section aria-labelledby="ind-title" className="relative pt-40 pb-16 md:pt-48 overflow-hidden">
          <div className="absolute inset-0 bg-electric-grid opacity-40 pointer-events-none" />
          <div className="container mx-auto px-6 md:px-12 relative grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <p className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Sector explorer / 15 sectors</p>
              <h1 id="ind-title" className="text-5xl md:text-7xl font-bold tracking-tight leading-[0.95] mb-8">
                Same discipline. <span className="text-gradient-primary">Your operation.</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Every sector has its own systems of record, its own paperwork and its own decisions that must stay with qualified people. Find yours to see a step-by-step reference workflow, from source data to evidence-grounded drafts to qualified review, plus where private AI could take repetitive work off your team, and where it should not.
              </p>
            </div>
            <div className="lg:col-span-5 lg:self-end">
              <div role="note" className="border border-amber-300/40 bg-amber-300/5 p-5 flex gap-4">
                <AlertTriangle aria-hidden="true" className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <p className="font-mono text-xs leading-relaxed text-amber-100">
                  <strong className="text-amber-300 uppercase tracking-widest">Illustrative, not case studies.</strong> These are patterns we can scope with you, not delivered client projects. Metrics describe what to measure; targets are agreed and validated in each pilot.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Industry explorer" className="border-t border-border pb-28">
          <div className="container mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-0 lg:gap-10 pt-10">
            <div className="lg:col-span-4 mb-10 lg:mb-0">
              <div className="lg:sticky lg:top-28">
                <label htmlFor="industry-search" className="font-mono text-xs uppercase tracking-widest text-primary block mb-3">Search sectors and subsectors</label>
                <div className="relative">
                  <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    id="industry-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="e.g. rail, insurance, biotech"
                    className="w-full bg-card border border-border pl-10 pr-4 py-3 font-mono text-sm placeholder:text-muted-foreground/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <p role="status" aria-live="polite" className="font-mono text-xs text-muted-foreground mt-3">
                  {visible.length === SECTORS.length ? `Showing all ${SECTORS.length} sectors` : `${visible.length} of ${SECTORS.length} sectors match "${query.trim()}"`}
                </p>
                {visible.length > 0 ? (
                  <div ref={tablistRef} role="tablist" aria-orientation="vertical" aria-label="Sectors" className="mt-5 border border-border divide-y divide-border lg:max-h-[60vh] lg:overflow-y-auto">
                    {visible.map((sector, index) => {
                      const active = selected?.id === sector.id;
                      return (
                        <button
                          key={sector.id}
                          type="button"
                          role="tab"
                          id={`tab-${sector.id}`}
                          aria-selected={active}
                          aria-controls="industry-panel"
                          tabIndex={active ? 0 : -1}
                          onClick={() => setSelectedId(sector.id)}
                          onKeyDown={(event) => onTabKey(event, index)}
                          className={cn(
                            'w-full text-left px-4 py-3 flex gap-3 items-baseline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                            active ? 'bg-primary/10 border-l-2 border-primary' : 'border-l-2 border-transparent hover:bg-card',
                          )}
                        >
                          <span className="font-mono text-[10px] text-muted-foreground w-9 shrink-0">{sector.code}</span>
                          <span className={cn('block font-medium', active && 'text-primary')}>{sector.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-5 border border-dashed border-border p-6">
                    <p className="font-medium mb-2">No sector matches that term.</p>
                    <Button size="sm" variant="outline" onClick={() => setQuery('')}>Show all sectors</Button>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 min-w-0">
              {selected ? (
                <article id="industry-panel" role="tabpanel" aria-labelledby={`tab-${selected.id}`} className="border border-border bg-card/40">
                  <header className="p-8 md:p-10 border-b border-border">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="font-mono text-xs text-primary">{selected.code}</span>
                      <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border border-amber-300/40 text-amber-300">Illustrative</span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{selected.name}</h2>
                    <ul className="flex flex-wrap gap-2 mb-6" aria-label="Subsectors">
                      {selected.subsectors.map((item) => (
                        <li key={item} className="font-mono text-[11px] px-2 py-1 bg-background border border-border text-muted-foreground">{item}</li>
                      ))}
                    </ul>
                    <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-2">Operational challenge</h3>
                    <p className="text-lg leading-relaxed">{selected.challenge}</p>
                  </header>

                  {workflow && <WorkflowPanel workflow={workflow} />}

                  <div className="p-8 md:p-10 border-b border-border">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-6">Illustrative use cases</h3>
                    <ol className="space-y-6">
                      {selected.useCases.map((useCase, index) => (
                        <li key={useCase.title} className="grid grid-cols-[2.5rem_1fr] gap-2">
                          <span className="font-mono text-xs text-muted-foreground pt-1">{String(index + 1).padStart(2, '0')}</span>
                          <div>
                            <p className="font-bold text-lg mb-1">{useCase.title}</p>
                            <p className="text-muted-foreground leading-relaxed">{useCase.body}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid md:grid-cols-2 border-b border-border">
                    <div className="p-8 md:p-10 border-b md:border-b-0 md:border-r border-border">
                      <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                        <Database aria-hidden="true" className="w-4 h-4" /> Typical source systems
                      </h3>
                      <ul className="space-y-2 font-mono text-sm">
                        {selected.sources.map((source) => (
                          <li key={source} className="flex gap-2"><span aria-hidden="true" className="text-primary">/</span>{source}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-8 md:p-10">
                      <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                        <Target aria-hidden="true" className="w-4 h-4" /> What we would measure
                      </h3>
                      <ul className="space-y-2 font-mono text-sm">
                        {selected.metrics.map((metric) => (
                          <li key={metric} className="flex gap-2"><span aria-hidden="true" className="text-primary">/</span>{metric}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-8 md:p-10 border-b border-border bg-primary/5">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-3">Suggested bounded pilot</h3>
                    <p className="text-lg leading-relaxed">{selected.pilot}</p>
                  </div>

                  <div className="p-8 md:p-10 border-b border-border">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                      <Shield aria-hidden="true" className="w-4 h-4" /> Safeguards and human approval
                    </h3>
                    <ul className="space-y-3">
                      {selected.safeguards.map((item) => (
                        <li key={item} className="flex gap-3 leading-relaxed">
                          <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <footer className="p-8 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <p className="text-muted-foreground max-w-md">
                      Working in {selected.name.toLowerCase()}? Bring one workflow and we will tell you plainly whether a pilot makes sense.
                    </p>
                    <Button size="lg" asChild>
                      <a href={mailtoHref(selected.cta)}>
                        {selected.cta} <ArrowRight aria-hidden="true" className="w-4 h-4 ml-2" />
                      </a>
                    </Button>
                  </footer>
                </article>
              ) : (
                <div className="border border-dashed border-border p-12 text-center text-muted-foreground font-mono text-sm">
                  Clear the search to choose a sector.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function WorkflowPanel({ workflow }: { workflow: SectorWorkflow }) {
  return (
    <section id="industry-workflow" className="p-8 md:p-10 border-b border-border">
      <p className="font-mono text-xs uppercase tracking-widest text-primary mb-3">Reference workflow / illustrative plan</p>
      <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{workflow.title}</h3>
      <p className="text-muted-foreground leading-relaxed max-w-3xl mb-6">{workflow.summary}</p>
      <ol className="space-y-4">
        {workflow.stages.map((stage, index) => (
          <li key={stage.title} className="border border-border bg-background/60 p-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
              {String(index + 1).padStart(2, '0')} · {STAGE_LABEL[stage.kind]}
            </p>
            <p className="font-bold text-lg mb-3">{stage.title}</p>
            <dl className="grid sm:grid-cols-2 gap-3 text-sm">
              <div><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Input</dt><dd>{stage.input}</dd></div>
              <div><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Activity</dt><dd>{stage.activity}</dd></div>
              <div><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Output</dt><dd>{stage.output}</dd></div>
              <div><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Accountable</dt><dd className="text-primary font-medium">{stage.owner}</dd></div>
            </dl>
          </li>
        ))}
      </ol>
      <p role="note" className="mt-6 border border-amber-300/40 bg-amber-300/5 p-5 text-sm leading-relaxed">
        <strong className="font-mono text-[11px] uppercase tracking-widest text-amber-300 block mb-1">People approve consequential actions</strong>
        {workflow.approvalNote} This is a reference plan, not a running automation.
      </p>
    </section>
  );
}
