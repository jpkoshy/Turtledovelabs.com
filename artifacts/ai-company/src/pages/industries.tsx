import { SectorPhoto } from '@/components/sector-photo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from 'wouter';
import { BrainCircuit, UserCheck, GitBranch, ArrowRight, Database, Search, Shield, Target } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useRouteMeta } from '@/lib/page-meta';
import { SECTORS, type Sector } from '@/data/sectors';
import { SECTOR_WORKFLOWS, type SectorWorkflow, type StageKind } from '@/data/workflows';
import { mailtoHref } from '@/lib/contact';
import { cn } from '@/lib/utils';

const stageIcons = { data: Database, ai: BrainCircuit, human: UserCheck, action: GitBranch, measure: Target };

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

  useEffect(() => {
    const list = tablistRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list && active) {
      const relativeTop = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (relativeTop < 0 || relativeTop + active.offsetHeight > list.clientHeight) {
        list.scrollTop += relativeTop - (list.clientHeight - active.offsetHeight) / 2;
      }
    }
  }, [selected, query]);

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
        <section aria-labelledby="ind-title" className="container mx-auto px-6 md:px-12 pt-32 pb-8">
          <h1 id="ind-title" className="text-4xl md:text-6xl font-bold tracking-tight">
            Explore <span className="text-gradient-primary">15 industries.</span>
          </h1>
          <p className="text-muted-foreground mt-4">
            Select a sector to see an illustrative workflow, not a client case study.
          </p>
        </section>

        <section aria-label="Industry explorer" className="border-t border-border pb-28">
          <div className="container mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-0 lg:gap-10 pt-10">
            <div className="lg:col-span-4 mb-10 lg:mb-0">
              <div className="lg:sticky lg:top-28">
                <label
                  htmlFor="industry-search"
                  className="font-mono text-xs uppercase tracking-widest text-primary block mb-3"
                >
                  Search sectors and subsectors
                </label>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                  />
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
                  {visible.length === SECTORS.length
                    ? `Showing all ${SECTORS.length} sectors`
                    : `${visible.length} of ${SECTORS.length} sectors match "${query.trim()}"`}
                </p>
                {visible.length > 0 ? (
                  <div
                    ref={tablistRef}
                    role="tablist"
                    aria-orientation="vertical"
                    aria-label="Sectors"
                    className="mt-5 border border-border divide-y divide-border max-h-52 lg:max-h-[60vh] overflow-y-auto"
                  >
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
                            'w-full text-left px-4 py-3 flex gap-3 items-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                            active
                              ? 'bg-primary/10 border-l-2 border-primary'
                              : 'border-l-2 border-transparent hover:bg-card',
                          )}
                        >
                          <SectorPhoto id={sector.id} className="w-12 h-10 shrink-0" />
                          <span className={cn('block font-medium', active && 'text-primary')}>{sector.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-5 border border-dashed border-border p-6">
                    <p className="font-medium mb-2">No sector matches that term.</p>
                    <Button size="sm" variant="outline" onClick={() => setQuery('')}>
                      Show all sectors
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 min-w-0">
              {selected ? (
                <article
                  key={selected.id}
                  id="industry-panel"
                  role="tabpanel"
                  aria-labelledby={`tab-${selected.id}`}
                  className="border border-border bg-card/40"
                >
                  <SectorPhoto id={selected.id} eager className="w-full aspect-[2.4/1]" />
                  <header className="p-5 md:p-8 border-b border-border">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="font-mono text-xs text-primary">{selected.code}</span>
                      <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border border-amber-300/40 text-amber-300">
                        Illustrative
                      </span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{selected.name}</h2>
                    <ul className="flex flex-wrap gap-2 mb-6" aria-label="Subsectors">
                      {selected.subsectors.map((item) => (
                        <li
                          key={item}
                          className="font-mono text-[11px] px-2 py-1 bg-background border border-border text-muted-foreground"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    <details>
                      <summary className="font-medium text-sky-300">{selected.short}</summary>
                      <p className="mt-3">{selected.challenge}</p>
                    </details>
                  </header>

                  {workflow && <WorkflowPanel workflow={workflow} />}

                  <div className="p-5 md:p-8 border-b border-border">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-6">
                      Illustrative use cases
                    </h3>
                    <ol className="space-y-6">
                      {selected.useCases.map((useCase, index) => (
                        <li key={useCase.title} className="grid grid-cols-[2.5rem_1fr] gap-2">
                          <span className="font-mono text-xs text-muted-foreground pt-1">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <p className="font-bold text-lg mb-1">{useCase.title}</p>
                            <p className="text-muted-foreground leading-relaxed">{useCase.body}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <details className="border-b border-border">
                    <summary className="p-5 md:p-8 text-lg font-semibold">
                      Data sources, metrics and pilot plan
                    </summary>
                    <div className="grid md:grid-cols-2 border-b border-border">
                      <div className="p-5 md:p-8 border-b md:border-b-0 md:border-r border-border">
                        <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                          <Database aria-hidden="true" className="w-4 h-4" /> Typical source systems
                        </h3>
                        <ul className="space-y-2 font-mono text-sm">
                          {selected.sources.map((source) => (
                            <li key={source} className="flex gap-2">
                              <span aria-hidden="true" className="text-primary">
                                /
                              </span>
                              {source}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-5 md:p-8">
                        <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                          <Target aria-hidden="true" className="w-4 h-4" /> What we would measure
                        </h3>
                        <ul className="space-y-2 font-mono text-sm">
                          {selected.metrics.map((metric) => (
                            <li key={metric} className="flex gap-2">
                              <span aria-hidden="true" className="text-primary">
                                /
                              </span>
                              {metric}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-5 md:p-8 border-b border-border bg-primary/5">
                      <h3 className="font-mono text-xs uppercase tracking-widest text-primary mb-3">
                        Suggested bounded pilot
                      </h3>
                      <p className="text-lg leading-relaxed">{selected.pilot}</p>
                    </div>
                  </details>

                  <div className="p-5 md:p-8 border-b border-border">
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

                  <footer className="p-5 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <p className="text-muted-foreground max-w-md">
                      Discuss a pilot for {selected.name.toLowerCase()}.
                    </p>
                    <Button className="h-auto py-3 whitespace-normal" asChild>
                      <a href={mailtoHref(selected.cta)}>
                        Contact us <ArrowRight aria-hidden="true" className="w-4 h-4 ml-2" />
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
    <section id="industry-workflow" className="p-5 md:p-8 border-b border-border">
      <p className="font-mono text-xs uppercase tracking-widest text-primary mb-3">Workflow</p>
      <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{workflow.title}</h3>
      <p className="text-muted-foreground leading-relaxed max-w-3xl mb-6">{workflow.summary}</p>
      <ol className="space-y-4">
        {workflow.stages.map((stage, index) => {
          const Icon = stageIcons[stage.kind];
          return (
            <li key={stage.title} className="relative border-l-2 border-primary/50 bg-background/60 p-4">
              <details className="group">
                <summary className="flex items-center gap-4 list-none [&::-webkit-details-marker]:hidden">
                  <Icon
                    className={cn(
                      'shrink-0 flow-icon',
                      stage.kind === 'human' ? 'text-amber-300' : 'text-primary',
                    )}
                    style={{ animationDelay: `${index * 0.65}s` }}
                  />
                  <span className="flex-1">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-primary mb-1">
                      {String(index + 1).padStart(2, '0')} · {STAGE_LABEL[stage.kind]}
                    </span>
                    <span className="font-semibold">{stage.title}</span>
                  </span>
                  <span aria-hidden="true" className="text-primary text-xl group-open:rotate-45">
                    +
                  </span>
                </summary>
                <dl className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Input
                    </dt>
                    <dd>{stage.input}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Activity
                    </dt>
                    <dd>{stage.activity}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Output
                    </dt>
                    <dd>{stage.output}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Accountable
                    </dt>
                    <dd className="text-primary font-medium">{stage.owner}</dd>
                  </div>
                </dl>
              </details>
            </li>
          );
        })}
      </ol>
      <p role="note" className="mt-6 border border-amber-300/40 bg-amber-300/5 p-5 text-sm leading-relaxed">
        <strong className="font-mono text-[11px] uppercase tracking-widest text-amber-300 block mb-1">
          People approve consequential actions
        </strong>
        {workflow.approvalNote} This is a reference plan, not a running automation.
      </p>
    </section>
  );
}
