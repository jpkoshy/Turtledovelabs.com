/** Sector catalog restored from the live turtledovelabs.com industries and marketplace pages. */
export interface UseCase { title: string; body: string }
export interface Sector {
  id: string;
  code: string;
  name: string;
  short: string;
  subsectors: string[];
  challenge: string;
  useCases: UseCase[];
  sources: string[];
  pilot: string;
  metrics: string[];
  safeguards: string[];
  cta: string;
}

export const SECTORS: Sector[] = [
  {
    "id": "agriculture-food",
    "code": "S.01",
    "name": "Agriculture and food",
    "short": "Field, plant and batch records that rarely line up.",
    "subsectors": [
      "Farming",
      "Food production",
      "Beverages",
      "Food processing",
      "Agribusiness"
    ],
    "challenge": "Agronomy notes, lab results, batch records and supplier certificates live in separate systems and paper forms. Teams spend hours reconciling them when an audit, recall question or yield review comes up.",
    "useCases": [
      {
        "title": "Batch and lot traceability assistant",
        "body": "Answer \"which inputs touched this lot?\" by linking production records, supplier certificates and QA results, with citations back to each source document."
      },
      {
        "title": "Supplier document intake",
        "body": "Extract expiry dates, certifications and specifications from supplier PDFs, flag gaps, and route them to the quality lead for confirmation."
      },
      {
        "title": "Field and sensor anomaly summaries",
        "body": "Summarize irrigation, weather and equipment telemetry into a daily exceptions list for agronomists to review."
      }
    ],
    "sources": [
      "ERP and batch records",
      "LIMS / lab results",
      "Supplier certificates (PDF)",
      "Farm management software",
      "IoT and weather feeds"
    ],
    "pilot": "One product line: build a traceability Q&A over the last season of batch, supplier and QA records, read-only, reviewed by the quality team.",
    "metrics": [
      "Time to assemble a traceability package",
      "Share of answers with a verifiable source citation",
      "Supplier documents processed without manual re-keying",
      "Quality-lead corrections per week"
    ],
    "safeguards": [
      "Food safety, recall and release decisions stay with qualified QA staff",
      "System suggests; it never releases or holds a lot",
      "Every answer links to the underlying record"
    ],
    "cta": "Discuss an agriculture and food pilot"
  },
  {
    "id": "energy-utilities",
    "code": "S.02",
    "name": "Energy and utilities",
    "short": "Asset-heavy operations with decades of maintenance history.",
    "subsectors": [
      "Oil and gas",
      "Renewables",
      "Electricity",
      "Water",
      "Grid operations",
      "Utilities"
    ],
    "challenge": "Work orders, inspection reports, SCADA alarms and engineering drawings span decades. Field crews and planners lose time finding the right procedure or the last known condition of an asset.",
    "useCases": [
      {
        "title": "Maintenance history search",
        "body": "Natural-language search across work orders, inspection notes and manuals for a given asset, grounded in your CMMS records."
      },
      {
        "title": "Work order drafting",
        "body": "Draft structured work orders from technician notes and photos, for a planner to review and submit."
      },
      {
        "title": "Alarm triage summaries",
        "body": "Group and summarize non-critical alarm streams into shift handover notes, leaving control decisions with operators."
      }
    ],
    "sources": [
      "CMMS / EAM (work orders)",
      "SCADA and historian data",
      "Inspection reports",
      "Engineering drawings and procedures",
      "GIS asset registers"
    ],
    "pilot": "One asset class at one site: a read-only maintenance history assistant for planners, deployed on-prem or in your private cloud.",
    "metrics": [
      "Time for a planner to locate asset history",
      "Work order drafts accepted with minor edits",
      "Citation accuracy on sampled answers",
      "Planner adoption over the pilot period"
    ],
    "safeguards": [
      "No control-system writes; operational technology stays isolated",
      "Safety-critical procedures are retrieved, never rewritten",
      "Qualified engineers approve any recommended action"
    ],
    "cta": "Discuss an energy and utilities pilot"
  },
  {
    "id": "materials-manufacturing",
    "code": "S.03",
    "name": "Materials and manufacturing",
    "short": "Quality, maintenance and spec knowledge trapped in silos.",
    "subsectors": [
      "Chemicals",
      "Metals",
      "Machinery",
      "Industrial products",
      "Plastics",
      "Discrete and process manufacturing"
    ],
    "challenge": "Nonconformance reports, specs, SOPs and machine data are scattered across MES, QMS and shared drives. Root-cause work and quoting depend on a few experienced people.",
    "useCases": [
      {
        "title": "Nonconformance root-cause assistant",
        "body": "Surface similar past NCRs, their causes and corrective actions when a new defect is logged."
      },
      {
        "title": "Specification and RFQ review",
        "body": "Compare incoming customer specs against your capabilities and past quotes, highlighting deviations for engineering review."
      },
      {
        "title": "SOP lookup on the floor",
        "body": "Operators ask questions and get the controlled SOP section, version and owner, not a paraphrase."
      }
    ],
    "sources": [
      "MES and QMS",
      "ERP (orders, BOMs)",
      "NCR / CAPA records",
      "SOPs and controlled documents",
      "Machine and sensor data"
    ],
    "pilot": "One line or product family: similar-NCR retrieval and draft root-cause notes for quality engineers.",
    "metrics": [
      "Time from NCR logged to draft root-cause hypothesis",
      "Engineer-rated relevance of retrieved cases",
      "RFQ review turnaround",
      "Repeat defect patterns surfaced"
    ],
    "safeguards": [
      "Product release and CAPA closure remain with quality engineers",
      "Controlled documents are cited by version, not modified",
      "Chemical and process safety guidance comes from your approved sources only"
    ],
    "cta": "Discuss a materials and manufacturing pilot"
  },
  {
    "id": "construction-real-estate",
    "code": "S.04",
    "name": "Construction and real estate",
    "short": "Contracts, RFIs and site reports in every format.",
    "subsectors": [
      "Building",
      "Development",
      "Real estate sales",
      "Property management",
      "Commercial construction"
    ],
    "challenge": "Project teams juggle drawings, specs, RFIs, submittals, change orders and leases. Finding the governing clause or the latest revision takes time and creates risk.",
    "useCases": [
      {
        "title": "RFI and submittal assistant",
        "body": "Draft RFI responses with references to the relevant spec sections and drawing revisions for the project engineer to edit."
      },
      {
        "title": "Lease and contract abstraction",
        "body": "Extract key dates, obligations and options from leases into a structured register, with clause citations."
      },
      {
        "title": "Daily report summaries",
        "body": "Turn site diaries and photos into weekly progress summaries and open-issue lists."
      }
    ],
    "sources": [
      "Project management platforms",
      "Drawings and specifications",
      "RFI / submittal logs",
      "Lease and contract repositories",
      "Property management systems"
    ],
    "pilot": "One active project or one lease portfolio: abstraction or RFI drafting with every field traceable to a page.",
    "metrics": [
      "RFI draft turnaround",
      "Abstraction fields accepted without correction",
      "Time to find a governing clause",
      "Missed-date issues surfaced in review"
    ],
    "safeguards": [
      "Structural, code and safety determinations stay with licensed professionals",
      "Legal interpretation of contracts goes to counsel",
      "Tenant and buyer decisions are made by people"
    ],
    "cta": "Discuss a construction and real estate pilot"
  },
  {
    "id": "consumer-retail",
    "code": "S.05",
    "name": "Consumer goods and retail",
    "short": "Product, inventory and customer data moving at speed.",
    "subsectors": [
      "Consumer goods",
      "Retail",
      "E-commerce",
      "CPG",
      "Merchandising"
    ],
    "challenge": "Product data, supplier feeds, returns and customer messages pile up across PIM, ERP and support tools. Catalog quality and response times slip as volume grows.",
    "useCases": [
      {
        "title": "Product data enrichment",
        "body": "Normalize supplier feeds into your attribute schema and draft descriptions for merchandiser approval."
      },
      {
        "title": "Returns and complaint classification",
        "body": "Classify return reasons and complaints to surface product defects or listing errors."
      },
      {
        "title": "Support reply drafting",
        "body": "Draft grounded replies from order data and policy, sent only after an agent approves."
      }
    ],
    "sources": [
      "PIM and ERP",
      "Order and returns data",
      "Support ticket history",
      "Supplier feeds",
      "POS and inventory"
    ],
    "pilot": "One category: attribute enrichment and description drafts reviewed by merchandisers before publishing.",
    "metrics": [
      "SKUs ready to publish per week",
      "Merchandiser edit rate",
      "Return-reason categories identified",
      "Agent time per drafted reply"
    ],
    "safeguards": [
      "Pricing and promotional claims approved by people",
      "Product safety and labeling claims never generated without review",
      "Customer data stays in your environment"
    ],
    "cta": "Discuss a consumer goods and retail pilot"
  },
  {
    "id": "transportation-logistics",
    "code": "S.06",
    "name": "Transportation and logistics",
    "short": "Exceptions, documents and handoffs across many parties.",
    "subsectors": [
      "Shipping",
      "Delivery",
      "Airlines",
      "Rail",
      "Supply chains",
      "Freight",
      "Warehousing"
    ],
    "challenge": "Bills of lading, customs forms, carrier emails and tracking events arrive in inconsistent formats. Exception handling is manual and knowledge sits in inboxes.",
    "useCases": [
      {
        "title": "Shipping document extraction",
        "body": "Extract and validate fields from BOLs, invoices and customs paperwork against the TMS, flagging mismatches."
      },
      {
        "title": "Exception desk triage",
        "body": "Classify delay and damage messages, attach shipment context and route to the right coordinator."
      },
      {
        "title": "Carrier communication drafts",
        "body": "Draft status updates to customers from live tracking data for a coordinator to send."
      }
    ],
    "sources": [
      "TMS / WMS",
      "EDI and carrier APIs",
      "Shared inboxes",
      "Customs and trade documents",
      "Telematics and tracking events"
    ],
    "pilot": "One lane or document type: extraction and validation with a human queue for every low-confidence field.",
    "metrics": [
      "Documents processed without re-keying",
      "Field-level accuracy on audited samples",
      "Exception routing time",
      "Coordinator workload on repetitive updates"
    ],
    "safeguards": [
      "Customs filings and declarations signed off by licensed brokers or staff",
      "Dispatch, crew and maintenance safety decisions stay with operators",
      "Confidence thresholds route uncertain items to people"
    ],
    "cta": "Discuss a transportation and logistics pilot"
  },
  {
    "id": "technology-telecom",
    "code": "S.07",
    "name": "Technology and telecommunications",
    "short": "Tickets, runbooks and incidents at volume.",
    "subsectors": [
      "Software",
      "Hardware",
      "IT services",
      "Communications",
      "Telecom networks",
      "SaaS"
    ],
    "challenge": "Support tickets, incident postmortems, runbooks and contracts grow faster than teams can index them. Engineers repeat investigations that were already solved.",
    "useCases": [
      {
        "title": "Incident and ticket knowledge search",
        "body": "Retrieve similar past incidents, linked fixes and runbooks when a new ticket arrives."
      },
      {
        "title": "Network change review",
        "body": "Summarize proposed config changes and related past incidents for change advisory review."
      },
      {
        "title": "Contract and SOW question answering",
        "body": "Answer entitlement questions from customer contracts with clause citations for account teams."
      }
    ],
    "sources": [
      "ITSM / ticketing",
      "Postmortems and runbooks",
      "Code repositories",
      "Network inventory and logs",
      "CRM and contracts"
    ],
    "pilot": "One support tier: similar-ticket retrieval and draft responses inside your existing ticketing tool.",
    "metrics": [
      "Time to first relevant answer",
      "Draft acceptance rate",
      "Escalations avoided after review",
      "Runbook coverage gaps found"
    ],
    "safeguards": [
      "Production changes go through your existing approval process",
      "No automated customer-facing commitments",
      "Secrets and credentials filtered before indexing"
    ],
    "cta": "Discuss a technology and telecom pilot"
  },
  {
    "id": "financial-services",
    "code": "S.08",
    "name": "Financial services",
    "short": "Document-heavy review under strict oversight.",
    "subsectors": [
      "Banking",
      "Insurance",
      "Payments",
      "Investments",
      "Wealth management",
      "Lending"
    ],
    "challenge": "Analysts and operations teams read large volumes of statements, policies, claims and filings. Work must be explainable, auditable and kept inside controlled environments.",
    "useCases": [
      {
        "title": "Claims and file summarization",
        "body": "Summarize claim files or loan packages into a structured brief with page citations for the adjuster or analyst."
      },
      {
        "title": "Policy and procedure Q&A",
        "body": "Answer internal questions about products and procedures from approved documents only."
      },
      {
        "title": "Reconciliation exception notes",
        "body": "Explain likely causes of payment or ledger breaks for operations staff to confirm."
      }
    ],
    "sources": [
      "Core banking and policy admin systems",
      "Claims and loan origination systems",
      "Document management",
      "Payment and ledger data",
      "Internal policy libraries"
    ],
    "pilot": "One document workflow (e.g. claim intake briefs) in a private environment, with every summary reviewed by a licensed or authorized staff member.",
    "metrics": [
      "Analyst time per file",
      "Citation accuracy on sampled briefs",
      "Reviewer correction rate",
      "Exceptions explained before escalation"
    ],
    "safeguards": [
      "No autonomous credit, underwriting, claims or investment decisions",
      "Qualified staff review and own every determination",
      "Audit logs support your compliance team; regulatory obligations remain yours to assess"
    ],
    "cta": "Discuss a financial services pilot"
  },
  {
    "id": "healthcare-life-sciences",
    "code": "S.09",
    "name": "Healthcare and life sciences",
    "short": "Administrative and research burden around clinical work.",
    "subsectors": [
      "Healthcare providers",
      "Medical devices",
      "Pharma",
      "Biotech",
      "Clinical research",
      "Hospitals"
    ],
    "challenge": "Clinicians and research teams lose time to referrals, prior documentation, literature and regulatory paperwork. Data is sensitive and must stay under strict control.",
    "useCases": [
      {
        "title": "Referral and intake summarization",
        "body": "Structure incoming referral documents into a draft intake summary for clinical staff to verify."
      },
      {
        "title": "Research literature and protocol search",
        "body": "Search internal protocols, study reports and approved literature with source citations."
      },
      {
        "title": "Quality and complaint record triage",
        "body": "Group device complaints or deviation reports for quality teams to investigate."
      }
    ],
    "sources": [
      "EHR exports (as permitted)",
      "Referral and fax intake",
      "Clinical trial documents",
      "QMS and complaint records",
      "Research repositories"
    ],
    "pilot": "One administrative workflow with de-identified or permitted data, deployed privately, with clinical or quality staff reviewing all outputs.",
    "metrics": [
      "Administrative time per intake",
      "Reviewer-verified accuracy on samples",
      "Time to locate protocol answers",
      "Complaint grouping agreement with reviewers"
    ],
    "safeguards": [
      "No autonomous diagnosis, treatment or medical decisions",
      "Licensed clinicians and qualified reviewers own all outputs",
      "Privacy and regulatory requirements assessed with your compliance team, not assumed"
    ],
    "cta": "Discuss a healthcare and life sciences pilot"
  },
  {
    "id": "media-entertainment",
    "code": "S.10",
    "name": "Media and entertainment",
    "short": "Archives, rights and metadata at catalog scale.",
    "subsectors": [
      "Publishing",
      "Broadcast",
      "Gaming",
      "Streaming",
      "Music",
      "Film and TV"
    ],
    "challenge": "Archives, rights agreements and content metadata are inconsistent. Teams struggle to find usable assets and confirm what they are allowed to use.",
    "useCases": [
      {
        "title": "Archive search and tagging",
        "body": "Generate searchable metadata and transcripts for archive footage, audio and text."
      },
      {
        "title": "Rights and licensing lookup",
        "body": "Answer \"can we use this asset here?\" from rights agreements, citing the clause for a rights manager to confirm."
      },
      {
        "title": "Player or reader feedback synthesis",
        "body": "Cluster reviews and support messages into themes for product and editorial teams."
      }
    ],
    "sources": [
      "DAM / MAM systems",
      "Rights and contracts databases",
      "Transcripts and captions",
      "Community and support channels",
      "CMS"
    ],
    "pilot": "One archive collection: transcription, tagging and search reviewed by librarians or editors.",
    "metrics": [
      "Assets with usable metadata",
      "Search success in user testing",
      "Rights queries answered with citations",
      "Editor correction rate"
    ],
    "safeguards": [
      "Rights clearance confirmed by people",
      "Editorial decisions stay with editors",
      "No generation of likenesses or voices without consent"
    ],
    "cta": "Discuss a media and entertainment pilot"
  },
  {
    "id": "hospitality-travel",
    "code": "S.11",
    "name": "Hospitality and travel",
    "short": "Guest requests and operations across many properties.",
    "subsectors": [
      "Hotels",
      "Restaurants",
      "Tourism",
      "Travel",
      "Resorts",
      "Events"
    ],
    "challenge": "Guest messages, reviews, SOPs and supplier contracts vary by property. Staff turnover makes consistent answers and operations hard.",
    "useCases": [
      {
        "title": "Guest message drafting",
        "body": "Draft replies from reservation data and property policy for staff to send."
      },
      {
        "title": "Review and feedback themes",
        "body": "Cluster reviews by property and topic to highlight operational issues."
      },
      {
        "title": "Staff SOP assistant",
        "body": "Answer procedure questions for new staff from your approved training material."
      }
    ],
    "sources": [
      "PMS and reservation systems",
      "POS",
      "Review platforms",
      "Training manuals and SOPs",
      "Supplier contracts"
    ],
    "pilot": "A few properties: review theme analysis plus SOP Q&A for front-desk staff.",
    "metrics": [
      "Response time to guest messages",
      "Recurring issues identified",
      "New-staff questions answered from SOPs",
      "Draft acceptance rate"
    ],
    "safeguards": [
      "Refunds and compensation approved by staff",
      "Allergen and food safety answers come only from verified sources",
      "Guest data stays in your environment"
    ],
    "cta": "Discuss a hospitality and travel pilot"
  },
  {
    "id": "education",
    "code": "S.12",
    "name": "Education",
    "short": "Policy, course and administrative work at institutional scale.",
    "subsectors": [
      "Schools",
      "Universities",
      "Training",
      "Learning platforms",
      "Continuing education"
    ],
    "challenge": "Staff answer the same policy, admissions and course questions repeatedly, and course material is hard to keep aligned across programs.",
    "useCases": [
      {
        "title": "Policy and student services Q&A",
        "body": "Answer staff and student questions from approved handbooks with citations, escalating anything ambiguous."
      },
      {
        "title": "Curriculum mapping",
        "body": "Map course outlines to learning outcomes and flag gaps for curriculum committees."
      },
      {
        "title": "Administrative form intake",
        "body": "Extract and route information from forms and transcripts for staff review."
      }
    ],
    "sources": [
      "SIS and LMS",
      "Handbooks and policies",
      "Course outlines",
      "Admissions documents",
      "Help desk tickets"
    ],
    "pilot": "One office (e.g. registrar): a staff-facing policy assistant before any student-facing use.",
    "metrics": [
      "Time to answer routine questions",
      "Escalation rate for ambiguous cases",
      "Citation accuracy",
      "Staff satisfaction in pilot survey"
    ],
    "safeguards": [
      "No autonomous admissions, grading or discipline decisions",
      "Student records handled under your privacy policies",
      "Educators and administrators review all consequential outputs"
    ],
    "cta": "Discuss an education pilot"
  },
  {
    "id": "professional-services",
    "code": "S.13",
    "name": "Professional and business services",
    "short": "Billable expertise buried in past work product.",
    "subsectors": [
      "Consulting",
      "Legal",
      "Accounting",
      "Staffing",
      "Marketing",
      "Advisory"
    ],
    "challenge": "Firms rebuild proposals, memos and analyses that already exist in past work. Knowledge sits with individuals and in document stores no one can search well.",
    "useCases": [
      {
        "title": "Precedent and past-work search",
        "body": "Find relevant prior deliverables, clauses or workpapers, respecting matter and client access controls."
      },
      {
        "title": "First-draft assembly",
        "body": "Assemble proposal or report drafts from approved templates and past content for a professional to edit."
      },
      {
        "title": "Document review support",
        "body": "Flag clauses, anomalies or missing items in contracts or ledgers for reviewer attention."
      }
    ],
    "sources": [
      "DMS (document management)",
      "Practice / engagement management",
      "Time and billing",
      "CRM",
      "Template libraries"
    ],
    "pilot": "One practice group: permission-aware search over past deliverables, read-only.",
    "metrics": [
      "Time to find relevant precedent",
      "Draft hours saved, as reported by reviewers",
      "Access-control test pass rate",
      "Reviewer usefulness rating"
    ],
    "safeguards": [
      "No legal, tax or audit opinions issued by the system",
      "Qualified professionals review and sign all work product",
      "No autonomous hiring or candidate rejection decisions"
    ],
    "cta": "Discuss a professional services pilot"
  },
  {
    "id": "government-public",
    "code": "S.14",
    "name": "Government and public services",
    "short": "High-volume casework under public accountability.",
    "subsectors": [
      "Public administration",
      "Defense",
      "Community services",
      "Municipal government",
      "Public agencies"
    ],
    "challenge": "Case files, applications, regulations and correspondence are high-volume and must be handled consistently, transparently and within strict data boundaries.",
    "useCases": [
      {
        "title": "Application and correspondence intake",
        "body": "Classify and summarize incoming applications or letters and route them to the right caseworker."
      },
      {
        "title": "Policy and regulation lookup",
        "body": "Answer staff questions from current legislation and internal guidance with citations."
      },
      {
        "title": "Records request support",
        "body": "Help staff locate responsive records for review before any release."
      }
    ],
    "sources": [
      "Case management systems",
      "Records and document repositories",
      "Legislation and policy manuals",
      "Correspondence inboxes",
      "Forms portals"
    ],
    "pilot": "One internal-facing intake queue, deployed in a government-controlled environment.",
    "metrics": [
      "Time to route new items",
      "Routing agreement with caseworkers",
      "Citation accuracy on policy answers",
      "Backlog trend during pilot"
    ],
    "safeguards": [
      "No autonomous eligibility, enforcement or benefit decisions",
      "Caseworkers and officials own determinations",
      "Security and procurement requirements assessed with your teams; no certification claims implied"
    ],
    "cta": "Discuss a government and public services pilot"
  },
  {
    "id": "nonprofit-social-impact",
    "code": "S.15",
    "name": "Nonprofit and social impact",
    "short": "Small teams, heavy reporting, sensitive beneficiaries.",
    "subsectors": [
      "Charities",
      "Foundations",
      "Advocacy",
      "NGOs",
      "Community organizations"
    ],
    "challenge": "Lean teams spend disproportionate time on grant applications, impact reporting and donor communication, while handling sensitive beneficiary information.",
    "useCases": [
      {
        "title": "Grant application drafting",
        "body": "Assemble draft responses from past applications, program data and reports for staff to refine."
      },
      {
        "title": "Impact report synthesis",
        "body": "Summarize program data and field notes into structured reports with sources."
      },
      {
        "title": "Grantmaking review support",
        "body": "For foundations: summarize applications against criteria for program officers to assess."
      }
    ],
    "sources": [
      "CRM / donor management",
      "Program and case data",
      "Past grant applications",
      "Field reports",
      "Finance exports"
    ],
    "pilot": "One reporting cycle: draft a funder report from existing program data, reviewed by program staff.",
    "metrics": [
      "Staff hours on report assembly",
      "Draft sections kept after review",
      "Data points traceable to source",
      "Reviewer confidence rating"
    ],
    "safeguards": [
      "Beneficiary data minimized and kept private",
      "Funding decisions made by program officers and boards",
      "No automated public advocacy statements"
    ],
    "cta": "Discuss a nonprofit and social impact pilot"
  }
];
