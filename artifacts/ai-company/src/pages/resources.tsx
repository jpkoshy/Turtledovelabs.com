import { motion } from 'framer-motion';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { useContact } from '@/components/contact-provider';
import { usePageMeta } from '@/lib/page-meta';

interface ExternalResource {
  title: string;
  publisher: string;
  desc: string;
  href: string;
}

const REGULATION: { group: string; items: ExternalResource[] }[] = [
  {
    group: 'Financial services',
    items: [
      {
        title: 'Guideline E-23: Model Risk Management',
        publisher: 'OSFI',
        desc: 'Expectations for federally regulated lenders and insurers on inventory, validation and monitoring of models, explicitly including AI and machine learning.',
        href: 'https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/guideline-e-23-model-risk-management-2027',
      },
      {
        title: 'Guideline B-10: Third-Party Risk Management',
        publisher: 'OSFI',
        desc: 'How regulated institutions must assess and govern outside providers, including AI vendors and the data they touch.',
        href: 'https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/third-party-risk-management-guideline',
      },
      {
        title: 'Guidance and directives',
        publisher: 'FINTRAC',
        desc: 'Anti-money-laundering obligations that shape how transaction-monitoring alerts are reviewed and reported.',
        href: 'https://fintrac-canafe.canada.ca/',
      },
    ],
  },
  {
    group: 'Privacy & data',
    items: [
      {
        title: 'PIPEDA',
        publisher: 'Office of the Privacy Commissioner of Canada',
        desc: 'Canada’s federal private-sector privacy law: consent, purpose limitation and safeguards for personal information.',
        href: 'https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/',
      },
      {
        title: 'Principles for responsible, trustworthy and privacy-protective generative AI',
        publisher: 'Office of the Privacy Commissioner of Canada',
        desc: 'Canadian privacy regulators’ joint principles for organizations building or deploying generative AI.',
        href: 'https://www.priv.gc.ca/en/privacy-topics/technology/artificial-intelligence/gd_principles_ai/',
      },
      {
        title: 'Law 25 (Québec)',
        publisher: 'Commission d’accès à l’information du Québec',
        desc: 'Québec’s modernized privacy regime, including privacy impact assessments and rights around automated decisions.',
        href: 'https://www.cai.gouv.qc.ca/',
      },
      {
        title: 'PHIPA (Ontario health privacy)',
        publisher: 'Information and Privacy Commissioner of Ontario',
        desc: 'Rules for health information custodians handling personal health information in Ontario.',
        href: 'https://www.ipc.on.ca/',
      },
    ],
  },
  {
    group: 'Public sector & AI governance',
    items: [
      {
        title: 'Directive on Automated Decision-Making',
        publisher: 'Treasury Board of Canada Secretariat',
        desc: 'Requirements for federal institutions using automated systems to make or support administrative decisions.',
        href: 'https://www.tbs-sct.canada.ca/pol/doc-eng.aspx?id=32592',
      },
      {
        title: 'Algorithmic Impact Assessment tool',
        publisher: 'Government of Canada',
        desc: 'The questionnaire that sets a system’s impact level under the Directive. Useful as a risk checklist outside government too.',
        href: 'https://www.canada.ca/en/government/system/digital-government/digital-government-innovations/responsible-use-ai/algorithmic-impact-assessment.html',
      },
      {
        title: 'Voluntary Code of Conduct on Advanced Generative AI Systems',
        publisher: 'Innovation, Science and Economic Development Canada',
        desc: 'Canada’s voluntary commitments on accountability, safety, transparency and human oversight for generative AI.',
        href: 'https://ised-isde.canada.ca/site/ised/en/voluntary-code-conduct-responsible-development-and-management-advanced-generative-ai-systems',
      },
      {
        title: 'AI Risk Management Framework',
        publisher: 'NIST',
        desc: 'The widely used Govern / Map / Measure / Manage framework for identifying and controlling AI risk.',
        href: 'https://www.nist.gov/itl/ai-risk-management-framework',
      },
      {
        title: 'ISO/IEC 42001 — AI management systems',
        publisher: 'ISO',
        desc: 'The certifiable management-system standard for organizations that develop or use AI.',
        href: 'https://www.iso.org/standard/42001',
      },
      {
        title: 'EU Artificial Intelligence Act',
        publisher: 'EUR-Lex',
        desc: 'Relevant if you serve EU customers: risk-tiered obligations for AI systems, phased in over several years.',
        href: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
      },
      {
        title: 'Cyber security guidance',
        publisher: 'Canadian Centre for Cyber Security',
        desc: 'Federal guidance on securing systems and infrastructure, including AI deployments.',
        href: 'https://www.cyber.gc.ca/en',
      },
    ],
  },
];

const RESEARCH: ExternalResource[] = [
  {
    title: 'The State of AI',
    publisher: 'McKinsey (Nov 2025)',
    desc: 'Most organizations use AI; only 39% report any enterprise-wide EBIT impact.',
    href: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
  },
  {
    title: 'Over 40% of agentic AI projects will be canceled by end of 2027',
    publisher: 'Gartner (Jun 2025)',
    desc: 'Cost, unclear value and weak risk controls are the reasons cited.',
    href: 'https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027',
  },
  {
    title: 'Private Cloud Outlook 2026',
    publisher: 'Broadcom (1,800 IT leaders)',
    desc: '56% of large enterprises run production AI inference on private cloud.',
    href: 'https://www.vmware.com/docs/private-cloud-outlook-2026',
  },
  {
    title: 'AI use by Canadian businesses, Q2 2026',
    publisher: 'Statistics Canada',
    desc: '19.2% of Canadian businesses used AI to produce goods or deliver services, up from 12.2%.',
    href: 'https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm',
  },
  {
    title: 'AI Index Report 2026',
    publisher: 'Stanford HAI',
    desc: 'Open-weight models now trail the best closed model by about 3% on public benchmarks.',
    href: 'https://hai.stanford.edu/ai-index',
  },
];

const CHECKLIST = [
  { title: 'One workflow, named', desc: 'The specific decision or document flow, who does it today, and roughly how many times a week.' },
  { title: 'What “correct” looks like', desc: 'A sample of 50–200 past cases with the outcome your team actually chose. This becomes the evaluation set.' },
  { title: 'Where the data lives', desc: 'Source systems (ERP, CRM, DMS, data warehouse), formats, and who can grant read access.' },
  { title: 'Where the model may run', desc: 'Your cloud account and region, on-prem servers, or an isolated network — and any residency rules.' },
  { title: 'Who must sign off', desc: 'Privacy, security, model risk, legal or clinical owners, and what each will want to see.' },
  { title: 'The cost of being wrong', desc: 'Which errors are cheap, which are expensive, and where a person must always make the final call.' },
];

const VENDOR_QUESTIONS = [
  'Does any of our data — prompts, documents or outputs — leave our environment, even for “abuse monitoring”?',
  'Which model and version is running, and can we pin it so behaviour does not change without notice?',
  'How was accuracy measured, on whose data, and can we see results broken down by case type?',
  'What happens when the model is unsure? Can we set thresholds for when a person reviews?',
  'Is every decision logged with its inputs, output, model version and reviewer, in a system we control?',
  'If we end the contract, do we keep the fine-tuned weights, prompts and evaluation sets?',
];

function ResourceCard({ r }: { r: ExternalResource }) {
  return (
    <a
      href={r.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group bg-background p-6 flex flex-col border-r border-b border-border hover:bg-card transition-colors"
    >
      <div className="font-mono text-[10px] uppercase tracking-widest text-primary/80 mb-3">{r.publisher}</div>
      <h4 className="text-base font-bold mb-2 group-hover:text-primary transition-colors">{r.title} ↗</h4>
      <p className="font-mono text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
    </a>
  );
}

function SectionHeading({ kicker, title, desc }: { kicker: string; title: string; desc?: string }) {
  return (
    <div className="mb-10 max-w-3xl">
      <h2 className="font-mono text-primary text-xs uppercase tracking-widest mb-4">{kicker}</h2>
      <h3 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">{title}</h3>
      {desc && <p className="text-muted-foreground font-mono text-sm leading-relaxed">{desc}</p>}
    </div>
  );
}

export default function Resources() {
  usePageMeta('Resources — Turtledove Labs', '/resources');
  const openContact = useContact();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-32">
        <section className="container mx-auto px-6 md:px-12 pb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <h1 className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Resources</h1>
            <p className="text-4xl md:text-6xl font-bold tracking-tighter leading-[1.1] mb-6">
              Plan private AI <span className="text-gradient">with your risk team, not around it.</span>
            </p>
            <p className="text-muted-foreground font-mono text-sm md:text-base leading-relaxed">
              Two working guides we use in every architecture review, plus the regulations and research behind how we scope projects.
            </p>
          </motion.div>
        </section>

        <section id="checklist" className="border-t border-border py-24 bg-card/40">
          <div className="container mx-auto px-6 md:px-12">
            <SectionHeading
              kicker="Guide 01"
              title="Architecture review prep checklist"
              desc="Bring these six things to a first conversation and we can usually scope a pilot in one session."
            />
            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
              {CHECKLIST.map((item, i) => (
                <li key={item.title} className="bg-background p-8">
                  <span className="font-mono text-primary text-sm">{String(i + 1).padStart(2, '0')} —</span>
                  <h4 className="text-lg font-bold mt-4 mb-2">{item.title}</h4>
                  <p className="font-mono text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="vendor-questions" className="border-t border-border py-24">
          <div className="container mx-auto px-6 md:px-12">
            <SectionHeading
              kicker="Guide 02"
              title="Six questions to ask any AI vendor"
              desc="Including us. If the answers are vague, the risk lands on you."
            />
            <ul className="max-w-3xl space-y-4">
              {VENDOR_QUESTIONS.map((q, i) => (
                <li key={q} className="flex gap-4 border-b border-border pb-4">
                  <span className="font-mono text-primary text-sm shrink-0">Q{i + 1}</span>
                  <span className="font-mono text-sm text-foreground leading-relaxed">{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="regulation" className="border-t border-border py-24 bg-card/40">
          <div className="container mx-auto px-6 md:px-12">
            <SectionHeading
              kicker="Regulation & frameworks"
              title="The rules we design around"
              desc="Primary sources, grouped by sector. Listed for reference, not as legal advice."
            />
            <div className="space-y-12">
              {REGULATION.map((g) => (
                <div key={g.group}>
                  <h4 className="font-mono text-sm uppercase tracking-widest text-foreground mb-4">{g.group}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-t border-border">
                    {g.items.map((r) => <ResourceCard key={r.href} r={r} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="research" className="border-t border-border py-24">
          <div className="container mx-auto px-6 md:px-12">
            <SectionHeading kicker="Market research" title="The numbers behind our approach" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-t border-border">
              {RESEARCH.map((r) => <ResourceCard key={r.href} r={r} />)}
            </div>
          </div>
        </section>

        <section className="border-t border-border py-24 bg-card">
          <div className="container mx-auto px-6 md:px-12 text-center max-w-2xl">
            <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">Have the checklist ready?</h3>
            <p className="text-muted-foreground font-mono text-sm leading-relaxed mb-8">
              Book a no-cost architecture review and we will scope one pilot against your own data.
            </p>
            <Button size="lg" className="w-full sm:w-auto" onClick={() => openContact('resources')}>Book an Architecture Review →</Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
