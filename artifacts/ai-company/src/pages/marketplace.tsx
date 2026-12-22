import { useEffect, useMemo, useState } from 'react';
import { Link, useSearch, useLocation } from 'wouter';
import { Search, Check, Plus, X, ArrowRight, Copy } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useRouteMeta } from '@/lib/page-meta';
import { CONTACT_EMAIL, mailtoHref } from '@/lib/contact';
import { trackEvent } from '@/lib/analytics';
import { SECTORS, type Sector } from '@/data/sectors';
import { cn } from '@/lib/utils';
import MarketplacePricing from '@/components/marketplace-pricing';

/* ─── Catalog ───────────────────────────────────────────────────────────── */

const KINDS = [
  { id: 'search', label: 'Search & answers', test: /search|lookup|q&a|question|answering|assistant/i },
  { id: 'summary', label: 'Summaries', test: /summar|synthesis|themes|brief/i },
  { id: 'draft', label: 'Drafting', test: /draft|reply|notes|assembly|correspondence/i },
  { id: 'extract', label: 'Extraction & intake', test: /extract|intake|abstraction|enrichment|tagging|mapping/i },
  { id: 'triage', label: 'Triage & review', test: /triage|classif|routing|review|exception/i },
  { id: 'other', label: 'Analysis', test: /.^/ },
] as const;
type KindId = (typeof KINDS)[number]['id'];

interface Blueprint {
  id: string;
  title: string;
  body: string;
  kind: KindId;
  sector: Sector;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kindOf = (title: string): KindId => KINDS.find((k) => k.test.test(title))?.id ?? 'other';
const kindLabel = (id: KindId) => KINDS.find((k) => k.id === id)!.label;

const BLUEPRINTS: Blueprint[] = SECTORS.flatMap((sector) =>
  sector.useCases.map((u) => ({
    id: `${sector.id}--${slug(u.title)}`,
    title: u.title,
    body: u.body,
    kind: kindOf(u.title),
    sector,
  })),
);
const BY_ID = new Map(BLUEPRINTS.map((b) => [b.id, b]));

/* ─── Shortlist (kept in this browser only) ─────────────────────────────── */

const STORAGE_KEY = 'tdl-marketplace-shortlist';

function useShortlist() {
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(saved) ? saved.filter((id) => BY_ID.has(id)) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable: shortlist lasts for this visit */
    }
  }, [ids]);
  const toggle = (id: string) => {
    const adding = !ids.includes(id);
    trackEvent(adding ? 'marketplace_shortlist_add' : 'marketplace_shortlist_remove', { blueprint: id });
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };
  return { ids, toggle, clear: () => setIds([]) };
}

function requestBody(items: Blueprint[]) {
  const lines = items.map((b) => `- ${b.title} (${b.sector.name})`).join('\n');
  return `Hello Turtledove Labs,\n\nWe'd like an architecture review covering:\n\n${lines}\n\nOur systems of record:\nWhere the work piles up today:\nTeam size and volume:\n\nThanks,`;
}

/* ─── Page ──────────────────────────────────────────────────────────────── */

export default function Marketplace() {
  useRouteMeta('/marketplace');
  const search = useSearch();
  const [, navigate] = useLocation();
  const openId = new URLSearchParams(search).get('blueprint');
  const open = openId ? BY_ID.get(openId) : undefined;

  const [query, setQuery] = useState('');
  const [sector, setSector] = useState<string>('all');
  const [kind, setKind] = useState<KindId | 'all'>('all');
  const [listOpen, setListOpen] = useState(false);
  const shortlist = useShortlist();

  const matches = (b: Blueprint, ignore?: 'sector' | 'kind') => {
    if (ignore !== 'sector' && sector !== 'all' && b.sector.id !== sector) return false;
    if (ignore !== 'kind' && kind !== 'all' && b.kind !== kind) return false;
    if (!query.trim()) return true;
    const hay = [b.title, b.body, b.sector.name, ...b.sector.subsectors, ...b.sector.sources].join(' ').toLowerCase();
    return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  };

  const results = useMemo(() => BLUEPRINTS.filter((b) => matches(b)), [query, sector, kind]);
  const sectorCounts = useMemo(() => {
    const pool = BLUEPRINTS.filter((b) => matches(b, 'sector'));
    return { all: pool.length, ...Object.fromEntries(SECTORS.map((s) => [s.id, pool.filter((b) => b.sector.id === s.id).length])) } as Record<string, number>;
  }, [query, kind]);
  const kindCounts = useMemo(() => {
    const pool = BLUEPRINTS.filter((b) => matches(b, 'kind'));
    return { all: pool.length, ...Object.fromEntries(KINDS.map((k) => [k.id, pool.filter((b) => b.kind === k.id).length])) } as Record<string, number>;
  }, [query, sector]);

  const openBlueprint = (id: string) => {
    trackEvent('marketplace_blueprint_opened', { blueprint: id });
    navigate(`/marketplace?blueprint=${encodeURIComponent(id)}`);
  };
  const closeBlueprint = () => navigate('/marketplace');
  const reset = () => {
    setQuery('');
    setSector('all');
    setKind('all');
  };

  const sectorName = sector === 'all' ? 'all 15 sectors' : SECTORS.find((s) => s.id === sector)?.name;

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="flex-1 min-w-0">
        {/* Hero */}
        <section className="relative pt-36 pb-16 border-b border-border overflow-hidden">
          <div className="absolute inset-0 bg-electric-grid opacity-20 pointer-events-none" />
          <div className="container mx-auto px-6 md:px-12 relative z-10 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-end">
            <div>
              <h1 className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Workflow Marketplace</h1>
              <p className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6">
                Pick a workflow. <span className="text-gradient">We build it inside your walls.</span>
              </p>
              <p className="text-muted-foreground text-lg max-w-2xl mb-8">
                {BLUEPRINTS.length} private AI blueprints across {SECTORS.length} sectors. Each is scoped to one workflow, runs in your
                environment, and keeps a person in charge of every consequential decision.
              </p>
              <label className="flex items-center gap-3 border border-border bg-card px-4 focus-within:border-primary transition-colors">
                <Search className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden />
                <span className="sr-only">Search blueprints</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search workflows, systems or sectors — e.g. claims, SOP, lease"
                  className="flex-1 bg-transparent py-4 text-base outline-none placeholder:text-muted-foreground"
                />
              </label>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-5 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                <span>Scope: one workflow</span>
                <span>Deploy: your environment</span>
                <span>Review: human</span>
              </div>
            </div>

            <ol className="border border-border bg-card/60 divide-y divide-border">
              {[
                ['Shortlist', 'Pick the blueprints that match where work piles up.'],
                ['Architecture review', 'We map your systems of record, data and constraints.'],
                ['Bounded pilot', 'One workflow, measured against agreed success criteria.'],
                ['Production', 'Continue with evidence in hand, not on a promise.'],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4 p-5">
                  <span className="font-mono text-primary text-sm pt-0.5">0{i + 1}</span>
                  <div>
                    <p className="font-bold">{title}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Catalog */}
        <section className="container mx-auto px-6 md:px-12 py-16 grid lg:grid-cols-[240px_minmax(0,1fr)] gap-10 min-w-0">
          <aside className="space-y-8">
            <FilterGroup
              title="Sector"
              value={sector}
              onChange={setSector}
              options={[{ id: 'all', label: 'All sectors' }, ...SECTORS.map((s) => ({ id: s.id, label: s.name }))]}
              counts={sectorCounts}
            />
            <FilterGroup
              title="Workflow type"
              value={kind}
              onChange={(v) => setKind(v as KindId | 'all')}
              options={[{ id: 'all', label: 'All types' }, ...KINDS.map((k) => ({ id: k.id, label: k.label }))]}
              counts={kindCounts}
            />
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <p className="text-muted-foreground" aria-live="polite">
                {results.length} blueprint{results.length === 1 ? '' : 's'} in {sectorName}
              </p>
              <Button variant="outline" onClick={() => setListOpen(true)}>
                Shortlist <span className="ml-2 bg-primary text-primary-foreground px-2 font-mono">{shortlist.ids.length}</span>
              </Button>
            </div>

            {results.length ? (
              <div className="grid gap-px bg-border border border-border sm:grid-cols-2 xl:grid-cols-3">
                {results.map((b) => {
                  const saved = shortlist.ids.includes(b.id);
                  return (
                    <article key={b.id} className="bg-background p-6 flex flex-col gap-3 min-w-0 break-words">
                      <div className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-widest">
                        <span className="text-muted-foreground">{b.sector.name}</span>
                        <span className="text-primary">· {kindLabel(b.kind)}</span>
                      </div>
                      <h2 className="text-xl font-bold leading-snug">{b.title}</h2>
                      <p className="text-sm text-muted-foreground flex-1">{b.body}</p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button size="sm" variant="outline" onClick={() => openBlueprint(b.id)}>
                          View blueprint
                        </Button>
                        <Button size="sm" variant={saved ? 'secondary' : 'ghost'} aria-pressed={saved} onClick={() => shortlist.toggle(b.id)}>
                          {saved ? <Check className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
                          {saved ? 'Shortlisted' : 'Shortlist'}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="border border-dashed border-border p-12 text-center text-muted-foreground">
                No blueprints match that.{' '}
                <button type="button" onClick={reset} className="text-primary underline underline-offset-4">
                  Clear filters
                </button>
              </div>
            )}
            <p className="mt-6 font-mono text-xs text-muted-foreground">
              Blueprints are illustrative patterns, not client case studies. Scope, data and timelines are set in your architecture review.
            </p>
          </div>
        </section>

        <MarketplacePricing />

        {/* Commitments */}
        <section className="border-t border-border bg-card/40">
          <div className="container mx-auto px-6 md:px-12 py-20 grid md:grid-cols-3 gap-10">
            {[
              ['Your data stays where you put it.', 'Models and retrieval run in your cloud tenancy, on-prem or air-gapped.'],
              ['A person stays accountable.', 'The system drafts, finds and flags. People approve consequential actions, and answers cite their sources.'],
              ['Prove it small before scaling it.', 'Each pilot has clear success criteria and an exit. You decide whether to continue.'],
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="text-xl font-bold mb-3">{title}</h3>
                <p className="font-mono text-sm text-muted-foreground leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />

      <BlueprintDialog
        blueprint={open}
        onClose={closeBlueprint}
        saved={!!open && shortlist.ids.includes(open.id)}
        onToggle={() => open && shortlist.toggle(open.id)}
      />
      <ShortlistSheet open={listOpen} onOpenChange={setListOpen} shortlist={shortlist} onOpenBlueprint={(id) => { setListOpen(false); openBlueprint(id); }} />
    </div>
  );
}

/* ─── Pieces ────────────────────────────────────────────────────────────── */

function FilterGroup({
  title, value, onChange, options, counts,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
  counts: Record<string, number>;
}) {
  return (
    <div>
      <h2 className="font-mono text-primary text-xs uppercase tracking-widest mb-3">{title}</h2>
      {/* A select on small screens keeps the catalog above the fold. */}
      <select
        aria-label={title}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="lg:hidden w-full bg-card border border-border px-3 py-3 text-base"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.label} ({counts[o.id] ?? 0})</option>
        ))}
      </select>
      <ul className="hidden lg:block">
        {options.filter((o) => o.id === value || counts[o.id]).map((o) => (
          <li key={o.id}>
            <button
              type="button"
              aria-pressed={value === o.id}
              onClick={() => onChange(o.id)}
              className={cn(
                'w-full flex justify-between gap-3 text-left text-sm px-3 py-2 border-l-2 transition-colors',
                value === o.id ? 'border-primary bg-card text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-card/60',
              )}
            >
              <span>{o.label}</span>
              <span className="font-mono text-xs">{counts[o.id] ?? 0}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlueprintDialog({
  blueprint: b, onClose, saved, onToggle,
}: {
  blueprint?: Blueprint;
  onClose: () => void;
  saved: boolean;
  onToggle: () => void;
}) {
  return (
    <Dialog open={!!b} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {b && (
          <>
            <DialogHeader>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {b.sector.code} {b.sector.name} <span className="text-primary">· {kindLabel(b.kind)}</span>
              </p>
              <DialogTitle className="text-2xl md:text-3xl font-bold leading-tight">{b.title}</DialogTitle>
              <DialogDescription className="text-base text-foreground/90">{b.body}</DialogDescription>
            </DialogHeader>

            <div className="space-y-6 text-sm">
              <Block title="The problem it addresses"><p className="text-muted-foreground">{b.sector.challenge}</p></Block>
              <div className="grid sm:grid-cols-2 gap-6">
                <Block title="Connects to"><List items={b.sector.sources} /></Block>
                <Block title="Fits teams in"><List items={b.sector.subsectors} /></Block>
              </div>
              <Block title="Typical pilot">
                <p className="border-l-2 border-primary bg-card px-4 py-3">{b.sector.pilot}</p>
              </Block>
              <div className="grid sm:grid-cols-2 gap-6">
                <Block title="Measured by"><List items={b.sector.metrics} /></Block>
                <Block title="Safeguards"><List items={b.sector.safeguards} /></Block>
              </div>
              <Block title={`More in ${b.sector.name}`}>
                <ul className="space-y-1">
                  {b.sector.useCases.filter((u) => u.title !== b.title).map((u) => (
                    <li key={u.title}>
                      <Link href={`/marketplace?blueprint=${b.sector.id}--${slug(u.title)}`} className="text-primary hover:underline underline-offset-4">
                        {u.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Block>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
              <Button asChild>
                <a
                  href={mailtoHref(`Blueprint request: ${b.title}`, requestBody([b]))}
                  onClick={() => trackEvent('marketplace_request', { blueprint: b.id, count: 1 })}
                >
                  Request this blueprint <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" onClick={onToggle} aria-pressed={saved}>
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                {saved ? 'Shortlisted' : 'Add to shortlist'}
              </Button>
              <p className="basis-full font-mono text-xs text-muted-foreground">
                Opens an email to {CONTACT_EMAIL}. Illustrative pattern, not a client case study.
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ShortlistSheet({
  open, onOpenChange, shortlist, onOpenBlueprint,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  shortlist: ReturnType<typeof useShortlist>;
  onOpenBlueprint: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const items = shortlist.ids.map((id) => BY_ID.get(id)!).filter(Boolean);
  const body = requestBody(items);
  const copy = () =>
    navigator.clipboard.writeText(body).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  return (
    <Sheet open={open} onOpenChange={(o) => { onOpenChange(o); setCopied(false); }}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Your shortlist</SheetTitle>
          <SheetDescription>Request these together in one architecture review. Saved in this browser only.</SheetDescription>
        </SheetHeader>
        {items.length ? (
          <div className="mt-6 space-y-6">
            <ul className="divide-y divide-border border-y border-border">
              {items.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <button type="button" onClick={() => onOpenBlueprint(b.id)} className="text-left">
                    <span className="block font-medium hover:text-primary">{b.title}</span>
                    <span className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{b.sector.name}</span>
                  </button>
                  <Button size="icon" variant="ghost" aria-label={`Remove ${b.title}`} onClick={() => shortlist.toggle(b.id)}>
                    <X className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3">
              <Button asChild>
                <a
                  href={mailtoHref(`Architecture review: ${items.length} blueprint${items.length === 1 ? '' : 's'}`, body)}
                  onClick={() => trackEvent('marketplace_request', { count: items.length })}
                >
                  Book an architecture review <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" onClick={copy}>
                <Copy className="w-4 h-4 mr-2" /> {copied ? 'Copied' : 'Copy request text'}
              </Button>
              <Button variant="ghost" onClick={shortlist.clear}>Clear shortlist</Button>
              <p className="font-mono text-xs text-muted-foreground">
                Opens an email to {CONTACT_EMAIL}. If your mail app doesn't open, copy the request and send it there.
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-6 text-muted-foreground">Nothing shortlisted yet. Add blueprints from the catalog to request them together.</p>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-mono text-primary text-xs uppercase tracking-widest mb-2">{title}</h3>
      {children}
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1 list-disc pl-5 marker:text-primary">
      {items.map((i) => <li key={i}>{i}</li>)}
    </ul>
  );
}
