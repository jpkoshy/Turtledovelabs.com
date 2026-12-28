import SectionHeading from '@/components/infographics/section-heading';
import StatBar from '@/components/infographics/stat-bar';

const charts = [
  {
    title: 'Most organizations use AI. Few see enterprise-wide profit impact.',
    bars: [
      { label: 'Use AI', value: 88, muted: true },
      { label: 'See EBIT impact', value: 39 },
    ],
    source: 'McKinsey, State of AI 2025',
    href: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
  },
  {
    title: 'AI use by Canadian businesses is rising fast.',
    bars: [
      { label: 'Year earlier', value: 12.2, muted: true },
      { label: 'Past year', value: 19.2 },
    ],
    source: 'Statistics Canada, Q2 2026',
    href: 'https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm',
  },
  {
    title: 'Many agentic AI projects are forecast to be canceled by the end of 2027.',
    bars: [{ label: 'Canceled', value: 40, display: '40%+' }],
    source: 'Gartner, June 2025',
    href: 'https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027',
  },
  {
    title: 'More than half of large enterprises run production AI on private cloud.',
    bars: [{ label: 'Private cloud', value: 56 }],
    source: 'Broadcom, Private Cloud Outlook 2026',
    href: 'https://www.vmware.com/docs/private-cloud-outlook-2026',
  },
];

export default function MarketContext() {
  return (
    <section id="market" className="py-14 relative border-t border-border bg-background/50">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading kicker="Market Context" title="Adoption is everywhere." accent="Results are not." />
        <div className="grid md:grid-cols-2 gap-6">
          {charts.map((chart) => (
            <figure key={chart.title} className="flex flex-col border border-border bg-card p-6 md:p-7">
              <h3 className="text-xl font-semibold leading-snug mb-5">{chart.title}</h3>
              <div className="grid gap-3">
                {chart.bars.map((bar) => (
                  <StatBar key={bar.label} {...bar} />
                ))}
              </div>
              <figcaption className="mt-auto pt-5 font-mono text-xs">
                <a href={chart.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {chart.source} ↗
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 font-mono text-xs text-muted-foreground">All bars use the same 0–100% scale.</p>
      </div>
    </section>
  );
}
