import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { Landmark, ShieldCheck, HeartPulse, Scale, Factory, Building2, type LucideIcon } from 'lucide-react';

interface Industry {
  icon: LucideIcon;
  name: string;
  problem: string;
  workflows: string[];
  pilot: string;
  frameworks: string[];
}

export const INDUSTRIES: Industry[] = [
  {
    icon: Landmark,
    name: 'Financial Services & Lending',
    problem: 'Analysts spend hours assembling credit memos and clearing alert queues that are mostly false positives.',
    workflows: [
      'Commercial credit memo drafting from financials and covenants',
      'AML / transaction-monitoring alert triage with cited rationale',
      'Complaint classification and regulatory-reportable flagging',
    ],
    pilot: 'Alert triage on one monitoring scenario, scored against your investigators’ historical dispositions.',
    frameworks: ['OSFI E-23', 'OSFI B-10', 'FINTRAC', 'PIPEDA'],
  },
  {
    icon: ShieldCheck,
    name: 'Insurance',
    problem: 'Claims and underwriting teams re-key the same facts from emails, PDFs and broker submissions.',
    workflows: [
      'First notice of loss intake, coverage check and routing',
      'Underwriting submission extraction into your rating fields',
      'Subrogation and fraud-indicator flagging for adjuster review',
    ],
    pilot: 'Submission extraction for one line of business, measured field-by-field against underwriter entry.',
    frameworks: ['OSFI E-23', 'PIPEDA', 'Law 25 (Québec)'],
  },
  {
    icon: HeartPulse,
    name: 'Healthcare & Life Sciences',
    problem: 'Clinical and admin staff lose time to referral backlogs and documentation, and patient data cannot leave the network.',
    workflows: [
      'Referral and intake triage against acceptance criteria',
      'Clinical note and discharge summary drafting for clinician sign-off',
      'Adverse-event and protocol-deviation detection in free text',
    ],
    pilot: 'Referral triage for one clinic or program, with every recommendation reviewed by a clinician.',
    frameworks: ['PHIPA (Ontario)', 'PIPEDA', 'Law 25 (Québec)'],
  },
  {
    icon: Scale,
    name: 'Legal & Professional Services',
    problem: 'Privileged documents cannot go to a public AI service, yet review work scales linearly with headcount.',
    workflows: [
      'Contract review against your negotiation playbook',
      'Due-diligence extraction across a data room',
      'Matter intake, conflict pre-screening and time-entry narratives',
    ],
    pilot: 'Playbook review on one contract type (e.g. NDAs or MSAs), compared with partner-approved markups.',
    frameworks: ['Solicitor–client privilege', 'PIPEDA', 'Client data residency'],
  },
  {
    icon: Factory,
    name: 'Manufacturing & Logistics',
    problem: 'Plant and fleet data sits in OT networks that will never be connected to a cloud AI API.',
    workflows: [
      'Predictive maintenance and sensor anomaly detection at the edge',
      'Bills of lading, customs and supplier document processing',
      'Demand and inventory forecasting by SKU and site',
    ],
    pilot: 'Anomaly detection on one production line or asset class, validated against your maintenance logs.',
    frameworks: ['IEC 62443', 'Air-gapped OT', 'CBSA / CUSMA documents'],
  },
  {
    icon: Building2,
    name: 'Public Sector & Utilities',
    problem: 'Correspondence and application volumes keep rising while every automated decision must be explainable.',
    workflows: [
      'Correspondence and service-request triage and drafting',
      'Permit and application completeness review',
      'Field-inspection report summarization and risk ranking',
    ],
    pilot: 'Completeness review on one application type, with a documented algorithmic impact assessment.',
    frameworks: ['Directive on Automated Decision-Making', 'AIA', 'Canadian data residency'],
  },
];

const CONTROLS = [
  { title: 'Model documentation', desc: 'Inventory entry, intended use, training data lineage and limitations — written for your model-risk or audit team.' },
  { title: 'Evaluation before launch', desc: 'A held-out test set built from your own historical decisions, with accuracy reported per category, not as one average.' },
  { title: 'Human-in-the-loop thresholds', desc: 'Confidence cut-offs that decide what is automated, what is suggested, and what always goes to a person.' },
  { title: 'Audit trail', desc: 'Every input, output, model version and reviewer action logged inside your environment.' },
  { title: 'Data residency', desc: 'Training and inference run in your VPC, on-prem or in a Canadian region. No third-party AI APIs.' },
  { title: 'Drift monitoring', desc: 'Ongoing checks that flag when live data or accuracy moves away from what was validated.' },
];

export default function Industries() {
  return (
    <section id="industries" className="py-32 relative border-t border-border bg-background">
      <div className="absolute inset-0 bg-electric-grid opacity-10 pointer-events-none" />
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 max-w-3xl"
        >
          <h2 className="font-mono text-primary text-xs uppercase tracking-widest mb-6">Industries</h2>
          <h3 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Built for teams that <span className="text-muted-foreground">answer to a regulator.</span>
          </h3>
          <p className="text-muted-foreground font-mono text-sm md:text-base leading-relaxed">
            Private AI matters most where data is sensitive and decisions are audited. These are the workflows we scope first in each sector, and the rules we design around from day one.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {INDUSTRIES.map((industry, i) => (
            <motion.article
              key={industry.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="bg-background p-8 flex flex-col"
            >
              <div className="w-11 h-11 mb-6 bg-primary/10 border border-primary/30 flex items-center justify-center">
                <industry.icon className="w-5 h-5 text-primary" />
              </div>
              <h4 className="text-xl font-bold mb-3">{industry.name}</h4>
              <p className="font-mono text-xs text-muted-foreground leading-relaxed mb-6">{industry.problem}</p>

              <ul className="space-y-2 mb-6">
                {industry.workflows.map((w) => (
                  <li key={w} className="flex gap-2 font-mono text-xs text-foreground leading-relaxed">
                    <span className="text-primary shrink-0">›</span>
                    {w}
                  </li>
                ))}
              </ul>

              <div className="border-l-2 border-primary/40 pl-4 mb-6">
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-1">Typical first pilot</div>
                <p className="font-mono text-xs text-muted-foreground leading-relaxed">{industry.pilot}</p>
              </div>

              <div className="mt-auto flex flex-wrap gap-2">
                {industry.frameworks.map((f) => (
                  <span key={f} className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 border border-border text-muted-foreground">
                    {f}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-20"
        >
          <h4 className="font-mono text-primary text-xs uppercase tracking-widest mb-3">Governance by default</h4>
          <p className="text-2xl md:text-3xl font-bold tracking-tight mb-10 max-w-3xl">
            What every deployment ships with, so your risk committee can say yes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-8">
            {CONTROLS.map((c) => (
              <div key={c.title}>
                <div className="font-mono text-sm text-foreground uppercase tracking-widest mb-2">{c.title}</div>
                <p className="font-mono text-xs text-muted-foreground leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 font-mono text-[11px] text-muted-foreground leading-relaxed max-w-3xl">
            Frameworks are listed to show what we design for, not as legal advice or a certification. See the{' '}
            <Link href="/resources" className="text-primary/80 hover:text-primary">resources page</Link> for the primary sources.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
