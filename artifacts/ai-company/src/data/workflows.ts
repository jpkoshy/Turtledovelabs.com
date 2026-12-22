export type StageKind = 'data' | 'ai' | 'human' | 'action' | 'measure';

export interface WorkflowStage {
  kind: StageKind;
  title: string;
  input: string;
  activity: string;
  output: string;
  owner: string;
}

export interface WorkflowPhase {
  phase: string;
  deliverables: string[];
  goNoGo: string;
}

export interface SectorWorkflow {
  title: string;
  summary: string;
  stages: WorkflowStage[];
  approvalNote: string;
  approach: WorkflowPhase[];
}

export const SECTOR_WORKFLOWS: Record<string, SectorWorkflow> = {
  "agriculture-food": {
    "title": "Lot traceability package, from records to QA sign-off",
    "summary": "For one product line, answer \"which inputs touched this lot?\" with every link cited, so the quality team assembles traceability evidence instead of hunting for it.",
    "stages": [
      {
        "kind": "data",
        "title": "Collect and align season records",
        "input": "Batch records from ERP, LIMS results, supplier certificate PDFs",
        "activity": "Read-only export, lot and supplier identifiers normalized, unreadable scans listed",
        "output": "Indexed record set with a known-gaps list",
        "owner": "Data engineer with the quality lead"
      },
      {
        "kind": "ai",
        "title": "Trace and extract",
        "input": "A lot number or supplier question",
        "activity": "Retrieve linked production, supplier and QA records; extract certificate expiry and spec fields",
        "output": "Draft traceability answer with a citation for each link",
        "owner": "Turtledove pipeline, read-only"
      },
      {
        "kind": "human",
        "title": "QA review gate",
        "input": "Draft answer, cited records, flagged gaps",
        "activity": "Quality lead checks each citation, corrects links, marks missing documents",
        "output": "Verified traceability package or a documented rejection",
        "owner": "Qualified quality lead"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Verified package",
        "activity": "Package filed to the audit or recall file by QA staff; supplier gaps routed to purchasing",
        "output": "Filed evidence; supplier follow-up tasks",
        "owner": "Quality team and purchasing"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Review corrections, timings, citation checks",
        "activity": "Compare package assembly time and correction patterns with the agreed baseline",
        "output": "Retrieval and extraction fixes for the next cycle",
        "owner": "Quality lead with Turtledove"
      }
    ],
    "approvalNote": "Release, hold and recall decisions are made by qualified QA staff. The system never releases or holds a lot.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Map of where batch, lab and supplier records live",
          "Sample traceability questions from recent audits"
        ],
        "goNoGo": "Proceed if records for one product line can be exported read-only and linked by lot."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Traceability Q&A over one season of records",
          "Weekly correction log reviewed with the quality lead"
        ],
        "goNoGo": "Proceed if citations hold up in quality-lead sampling and the team wants to keep using it."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Hardened private deployment for agreed product lines",
          "Runbook for adding new record sources"
        ],
        "goNoGo": "Expand only where QA confirms evidence quality and ownership of review is staffed."
      }
    ]
  },
  "energy-utilities": {
    "title": "Asset history and work order drafting for planners",
    "summary": "For one asset class at one site, give planners the last known condition of an asset in minutes and a draft work order they can correct, with operational technology left untouched.",
    "stages": [
      {
        "kind": "data",
        "title": "Prepare maintenance history",
        "input": "CMMS work orders, inspection reports, manuals, GIS asset register",
        "activity": "Read-only extract; asset tags reconciled; no connection to control systems",
        "output": "Asset-keyed index of history and procedures",
        "owner": "Data engineer with the maintenance planner"
      },
      {
        "kind": "ai",
        "title": "Retrieve and draft",
        "input": "Planner query or technician notes and photos",
        "activity": "Retrieve prior work, inspections and the governing procedure; draft a structured work order",
        "output": "Cited history summary and draft work order",
        "owner": "Turtledove pipeline, read-only"
      },
      {
        "kind": "human",
        "title": "Engineering review gate",
        "input": "Draft work order with cited sources",
        "activity": "Planner edits scope; qualified engineer approves any recommended action",
        "output": "Approved, edited or rejected draft",
        "owner": "Planner and qualified engineer"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved draft",
        "activity": "Planner submits through the existing CMMS workflow; nothing written automatically",
        "output": "Work order in CMMS under normal controls",
        "owner": "Maintenance planner"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Search times, draft edits, sampled citations",
        "activity": "Track lookup time, edit depth and citation accuracy against baseline",
        "output": "Tuned retrieval and draft templates",
        "owner": "Planning lead with Turtledove"
      }
    ],
    "approvalNote": "Safety-critical and operational decisions stay with qualified engineers and operators. The system has no write path to control systems.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Inventory of CMMS, inspection and procedure sources for one asset class",
          "Network and isolation boundary review"
        ],
        "goNoGo": "Proceed if history can be exported read-only without touching OT networks."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "History assistant for planners at one site",
          "Sampled citation review with engineers"
        ],
        "goNoGo": "Proceed if planners adopt it and engineers trust the cited history."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "On-premise or private-cloud deployment",
          "Change process for adding asset classes"
        ],
        "goNoGo": "Expand only with named engineering owners for review at each new site."
      }
    ]
  },
  "materials-manufacturing": {
    "title": "Nonconformance to draft root-cause hypothesis",
    "summary": "When a new NCR is logged on one line, surface similar past cases and their corrective actions so quality engineers start from evidence, not memory.",
    "stages": [
      {
        "kind": "data",
        "title": "Index quality history",
        "input": "NCR and CAPA records, controlled SOPs by version, relevant MES data",
        "activity": "Read-only extract; document versions and owners captured",
        "output": "Searchable NCR and SOP index",
        "owner": "Data engineer with quality engineering"
      },
      {
        "kind": "ai",
        "title": "Match and draft",
        "input": "New NCR description and defect data",
        "activity": "Retrieve similar NCRs, causes and CAPAs; draft root-cause hypotheses with citations",
        "output": "Draft hypothesis note with linked precedents",
        "owner": "Turtledove pipeline, read-only"
      },
      {
        "kind": "human",
        "title": "Quality engineer gate",
        "input": "Draft note and retrieved cases",
        "activity": "Engineer rates relevance, rejects weak matches, writes the actual hypothesis",
        "output": "Engineer-owned root-cause notes",
        "owner": "Quality engineer"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Engineer-owned notes",
        "activity": "Recorded in QMS by the engineer under the existing CAPA process",
        "output": "QMS entry with traceable references",
        "owner": "Quality engineering"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Relevance ratings, time-to-hypothesis, repeat patterns",
        "activity": "Compare to baseline; review repeat defect patterns surfaced",
        "output": "Retrieval tuning and pattern report",
        "owner": "Quality manager with Turtledove"
      }
    ],
    "approvalNote": "Product release and CAPA closure remain with quality engineers. Controlled documents are cited by version, never modified.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "NCR and CAPA data audit for one product family",
          "Agreed relevance rating scale"
        ],
        "goNoGo": "Proceed if enough historical NCRs are readable and linkable."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Similar-NCR retrieval and draft notes",
          "Engineer relevance log"
        ],
        "goNoGo": "Proceed if engineers rate retrieved cases useful on their own scale."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment linked to QMS read access",
          "Extension plan for RFQ review"
        ],
        "goNoGo": "Expand only where quality owners commit to review."
      }
    ]
  },
  "construction-real-estate": {
    "title": "Lease abstraction or RFI drafting with page-level traceability",
    "summary": "For one project or one lease portfolio, produce abstraction fields or RFI drafts where every value points to a page, ready for professionals to edit.",
    "stages": [
      {
        "kind": "data",
        "title": "Gather governing documents",
        "input": "Leases and amendments, or specs, drawings and RFI logs",
        "activity": "Read-only collection; latest revisions identified; superseded versions marked",
        "output": "Revision-aware document index",
        "owner": "Data engineer with project or portfolio admin"
      },
      {
        "kind": "ai",
        "title": "Extract and draft",
        "input": "Lease set or new RFI",
        "activity": "Extract dates, obligations and options; or draft an RFI response citing spec sections and drawing revisions",
        "output": "Structured register or RFI draft with page citations",
        "owner": "Turtledove pipeline, read-only"
      },
      {
        "kind": "human",
        "title": "Professional review gate",
        "input": "Draft register or RFI with citations",
        "activity": "Project engineer or lease administrator verifies; counsel reviews legal interpretation",
        "output": "Verified register or approved RFI response",
        "owner": "Project engineer, lease admin, counsel"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved output",
        "activity": "Issued through the project platform or entered into the property system by staff",
        "output": "Issued RFI or updated lease register",
        "owner": "Project or property team"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Field corrections, turnaround, missed-date catches",
        "activity": "Compare with baseline; review fields most often corrected",
        "output": "Extraction schema and prompt fixes",
        "owner": "Portfolio or project lead with Turtledove"
      }
    ],
    "approvalNote": "Structural, code and safety determinations stay with licensed professionals; tenant, buyer and legal decisions are made by people.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one project or one portfolio",
          "Field schema for the register or RFI template"
        ],
        "goNoGo": "Proceed if documents are accessible and revisions can be identified."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Abstraction or RFI drafting on the chosen scope",
          "Field-level correction log"
        ],
        "goNoGo": "Proceed if reviewers accept fields and find clauses faster."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment connected to existing repositories",
          "Onboarding guide for new projects"
        ],
        "goNoGo": "Expand only with named reviewers for each new project or portfolio."
      }
    ]
  },
  "consumer-retail": {
    "title": "Category enrichment from supplier feed to approved listing",
    "summary": "For one category, turn messy supplier feeds into schema-ready attributes and description drafts that merchandisers approve before anything is published.",
    "stages": [
      {
        "kind": "data",
        "title": "Normalize supplier feeds",
        "input": "Supplier feeds, PIM schema, existing approved listings",
        "activity": "Map feed fields to your attribute schema; flag missing or conflicting values",
        "output": "Mapped attribute set with gap flags",
        "owner": "Data engineer with category merchandiser"
      },
      {
        "kind": "ai",
        "title": "Enrich and draft",
        "input": "Mapped attributes and style guide",
        "activity": "Fill attributes from source evidence only; draft descriptions; flag safety or labeling claims",
        "output": "Draft listing with source notes and flagged claims",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Merchandiser gate",
        "input": "Draft listings and flags",
        "activity": "Merchandiser edits, rejects unsupported claims, approves pricing and promotional wording",
        "output": "Approved or returned listings",
        "owner": "Merchandiser"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved listings",
        "activity": "Published through the existing PIM workflow by staff",
        "output": "Live listings under normal controls",
        "owner": "E-commerce team"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Edit rates, SKUs ready, return reasons",
        "activity": "Track throughput and edit depth; link return reasons to listing errors",
        "output": "Schema and prompt improvements",
        "owner": "Category lead with Turtledove"
      }
    ],
    "approvalNote": "Pricing, promotional and product safety or labeling claims are approved by people before publication.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Attribute schema and style guide review",
          "Sample of supplier feeds for one category"
        ],
        "goNoGo": "Proceed if feeds carry enough evidence to support attributes."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Enrichment and drafts for one category",
          "Merchandiser edit log"
        ],
        "goNoGo": "Proceed if merchandisers keep drafts with acceptable edits."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment alongside PIM",
          "Category rollout checklist"
        ],
        "goNoGo": "Expand category by category with merchandiser sign-off."
      }
    ]
  },
  "transportation-logistics": {
    "title": "Shipping document extraction with a human queue",
    "summary": "For one lane or document type, extract and validate fields against the TMS, and route every low-confidence or mismatched field to a person.",
    "stages": [
      {
        "kind": "data",
        "title": "Intake documents",
        "input": "BOLs, invoices, customs paperwork, TMS shipment records",
        "activity": "Collect from inboxes and EDI; classify document type; link to shipment",
        "output": "Document set matched to shipments",
        "owner": "Data engineer with operations coordinator"
      },
      {
        "kind": "ai",
        "title": "Extract and validate",
        "input": "Classified documents",
        "activity": "Extract fields; compare with TMS; score confidence per field",
        "output": "Extracted fields with mismatches and low-confidence flags",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Coordinator review gate",
        "input": "Flagged fields and mismatches",
        "activity": "Coordinator confirms or corrects; customs items go to licensed brokers or staff",
        "output": "Verified field set",
        "owner": "Coordinator; licensed broker for customs"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Verified fields",
        "activity": "Entered or confirmed in TMS by staff; filings signed off by authorized people",
        "output": "Updated shipment records",
        "owner": "Operations team"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Audited samples, re-keying counts, routing times",
        "activity": "Field-level accuracy audit against baseline; adjust thresholds",
        "output": "Revised confidence thresholds and extraction rules",
        "owner": "Ops lead with Turtledove"
      }
    ],
    "approvalNote": "Customs filings and declarations are signed off by licensed brokers or staff; dispatch and safety decisions stay with operators.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of lane or document type",
          "Field list and audit sampling method"
        ],
        "goNoGo": "Proceed if documents and TMS records can be matched reliably."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Extraction and validation with human queue",
          "Field-level audit reports"
        ],
        "goNoGo": "Proceed if audited accuracy meets the threshold agreed with ops."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment connected to TMS read access",
          "Threshold governance process"
        ],
        "goNoGo": "Expand per document type after its own audit."
      }
    ]
  },
  "technology-telecom": {
    "title": "Ticket to grounded draft inside your ticketing tool",
    "summary": "For one support tier, retrieve similar past tickets, fixes and runbooks when a new ticket arrives, and draft a response an engineer approves.",
    "stages": [
      {
        "kind": "data",
        "title": "Index support knowledge",
        "input": "Ticket history, postmortems, runbooks",
        "activity": "Read-only extract; secrets and credentials filtered before indexing",
        "output": "Filtered knowledge index",
        "owner": "Data engineer with support lead"
      },
      {
        "kind": "ai",
        "title": "Retrieve and draft",
        "input": "New ticket",
        "activity": "Find similar incidents and runbook steps; draft a response with links",
        "output": "Draft reply and cited references in the ticket",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Engineer review gate",
        "input": "Draft and references",
        "activity": "Engineer edits or discards; no customer commitments without approval",
        "output": "Approved reply or escalation",
        "owner": "Support engineer"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved reply",
        "activity": "Sent by the engineer; any production change goes through change approval",
        "output": "Ticket update under normal controls",
        "owner": "Support team; change advisory board"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Acceptance, time to first relevant answer, gaps",
        "activity": "Compare with baseline; log runbook coverage gaps",
        "output": "Runbook gap list and retrieval fixes",
        "owner": "Support manager with Turtledove"
      }
    ],
    "approvalNote": "Production changes go through your existing approval process; customer-facing commitments are made by people.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Ticketing access review and secrets-filter plan",
          "Sample of resolved tickets for evaluation"
        ],
        "goNoGo": "Proceed if history can be indexed with secrets reliably removed."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "In-tool retrieval and drafting for one tier",
          "Draft acceptance log"
        ],
        "goNoGo": "Proceed if engineers accept drafts and find answers faster."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment across agreed tiers",
          "Extension plan for change review summaries"
        ],
        "goNoGo": "Expand per tier with support leads owning review."
      }
    ]
  },
  "financial-services": {
    "title": "Claim or loan file to cited brief for an authorized reviewer",
    "summary": "For one document workflow, such as claim intake, produce a structured brief with page citations that a licensed or authorized staff member reviews and owns.",
    "stages": [
      {
        "kind": "data",
        "title": "Prepare the file",
        "input": "Claim or loan documents from DMS and origination systems, approved policy library",
        "activity": "Private-environment intake; documents classified; access controls applied",
        "output": "Complete, access-controlled file set",
        "owner": "Data engineer with operations lead"
      },
      {
        "kind": "ai",
        "title": "Extract and summarize",
        "input": "File set and brief template",
        "activity": "Extract key facts; summarize into the brief with page citations; flag missing documents",
        "output": "Draft brief with citations and gaps",
        "owner": "Turtledove pipeline in your environment"
      },
      {
        "kind": "human",
        "title": "Authorized reviewer gate",
        "input": "Draft brief and source pages",
        "activity": "Adjuster or analyst verifies each fact and makes any determination",
        "output": "Reviewed brief; determination recorded by the reviewer",
        "owner": "Licensed adjuster or authorized analyst"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Reviewed brief and determination",
        "activity": "Entered in the system of record under existing controls; audit log retained",
        "output": "Auditable file record",
        "owner": "Operations staff"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Correction rate, citation samples, time per file",
        "activity": "Sampled citation accuracy and reviewer corrections against baseline",
        "output": "Evidence pack for your compliance team",
        "owner": "Operations lead with Turtledove"
      }
    ],
    "approvalNote": "Credit, underwriting, claims and investment determinations are made and owned by qualified staff. Regulatory obligations remain yours to assess.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one document workflow",
          "Environment and access-control requirements with your risk team"
        ],
        "goNoGo": "Proceed if the workflow can run inside your controlled environment."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Brief generation with full reviewer sign-off",
          "Sampled citation audit"
        ],
        "goNoGo": "Proceed if reviewers and compliance accept the audit evidence."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Hardened private deployment with audit logs",
          "Model and prompt change control"
        ],
        "goNoGo": "Expand only after your compliance team assesses the evidence."
      }
    ]
  },
  "healthcare-life-sciences": {
    "title": "Referral intake to a draft summary clinical staff verify",
    "summary": "For one administrative workflow, structure incoming referral documents into a draft intake summary, using de-identified or permitted data, deployed privately.",
    "stages": [
      {
        "kind": "data",
        "title": "Permitted intake",
        "input": "Referral and fax intake, permitted EHR exports",
        "activity": "Data use confirmed with your compliance team; de-identification where required",
        "output": "Permitted, access-controlled document set",
        "owner": "Data engineer with privacy officer"
      },
      {
        "kind": "ai",
        "title": "Structure and draft",
        "input": "Referral documents and intake template",
        "activity": "Extract administrative fields; draft summary with source references; flag illegible items",
        "output": "Draft intake summary with citations",
        "owner": "Turtledove pipeline, private deployment"
      },
      {
        "kind": "human",
        "title": "Clinical staff gate",
        "input": "Draft summary and source documents",
        "activity": "Clinical staff verify every field and correct omissions",
        "output": "Verified intake summary",
        "owner": "Licensed clinician or qualified staff"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Verified summary",
        "activity": "Entered into your system by staff; clinical decisions made separately by clinicians",
        "output": "Record under existing governance",
        "owner": "Clinical administration"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Sampled accuracy, time per intake",
        "activity": "Reviewer-verified accuracy and admin time against baseline",
        "output": "Template and extraction fixes",
        "owner": "Clinical admin lead with Turtledove"
      }
    ],
    "approvalNote": "Diagnosis, treatment and all medical decisions are made by licensed clinicians. The system does not make medical decisions.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one administrative workflow",
          "Privacy and data-use assessment with your compliance team"
        ],
        "goNoGo": "Proceed only if permitted data use is confirmed."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Private draft summaries with full staff review",
          "Verified accuracy samples"
        ],
        "goNoGo": "Proceed if reviewers confirm accuracy and workload benefit."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment under your governance",
          "Extension plan for protocol search or complaint triage"
        ],
        "goNoGo": "Expand only with clinical and quality owners for each workflow."
      }
    ]
  },
  "media-entertainment": {
    "title": "Archive collection to searchable, rights-aware assets",
    "summary": "For one archive collection, generate transcripts and metadata librarians review, and answer rights questions with the clause cited for a rights manager.",
    "stages": [
      {
        "kind": "data",
        "title": "Collect archive and rights",
        "input": "DAM or MAM assets, captions, rights agreements",
        "activity": "Read-only access; asset IDs linked to agreements",
        "output": "Linked asset and rights index",
        "owner": "Data engineer with archive librarian"
      },
      {
        "kind": "ai",
        "title": "Transcribe, tag and look up",
        "input": "Assets and rights questions",
        "activity": "Generate transcripts and tags; retrieve relevant rights clauses",
        "output": "Draft metadata and cited rights notes",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Librarian and rights gate",
        "input": "Draft metadata and rights notes",
        "activity": "Librarians correct tags; rights manager confirms usage",
        "output": "Approved metadata; confirmed or denied rights",
        "owner": "Librarian, rights manager"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved records",
        "activity": "Written to DAM by staff; clearances recorded by rights team",
        "output": "Searchable, cleared assets",
        "owner": "Archive and rights teams"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Correction rates, search tests",
        "activity": "User testing of search success; editor corrections vs baseline",
        "output": "Tagging vocabulary updates",
        "owner": "Archive lead with Turtledove"
      }
    ],
    "approvalNote": "Rights clearance and editorial decisions are confirmed by people; no likenesses or voices are generated without consent.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one collection",
          "Tag vocabulary and rights data review"
        ],
        "goNoGo": "Proceed if assets and agreements can be linked."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Transcription, tagging and rights lookup on the collection",
          "Search user testing"
        ],
        "goNoGo": "Proceed if librarians and rights managers trust the outputs."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment alongside DAM",
          "Collection onboarding guide"
        ],
        "goNoGo": "Expand collection by collection with librarian review."
      }
    ]
  },
  "hospitality-travel": {
    "title": "Review themes and SOP answers across a few properties",
    "summary": "For a few properties, cluster reviews into operational themes and answer front-desk procedure questions from approved SOPs.",
    "stages": [
      {
        "kind": "data",
        "title": "Gather property material",
        "input": "Review exports, SOPs and training manuals, PMS policy data",
        "activity": "Collect per property; approved SOP versions marked",
        "output": "Property-tagged review and SOP index",
        "owner": "Data engineer with operations manager"
      },
      {
        "kind": "ai",
        "title": "Cluster and answer",
        "input": "Reviews and staff questions",
        "activity": "Cluster reviews by topic; answer questions from approved SOPs with citations",
        "output": "Theme report and cited answers",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Manager review gate",
        "input": "Themes and answers",
        "activity": "Managers validate themes; escalate unclear answers; approve any refunds or compensation",
        "output": "Validated themes and approved responses",
        "owner": "Property manager"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Validated themes",
        "activity": "Assigned as operational tasks by managers through existing tools",
        "output": "Owned operational follow-ups",
        "owner": "Property operations"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Questions answered, recurring issues",
        "activity": "Track answered questions and recurring issues against baseline",
        "output": "SOP gap list",
        "owner": "Operations lead with Turtledove"
      }
    ],
    "approvalNote": "Refunds and compensation are approved by staff; allergen and food safety answers come only from verified sources.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Selection of properties",
          "SOP currency review"
        ],
        "goNoGo": "Proceed if SOPs are current enough to answer from."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Theme analysis and staff SOP assistant",
          "Staff feedback log"
        ],
        "goNoGo": "Proceed if managers act on themes and staff use the assistant."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment across agreed properties",
          "SOP update ownership process"
        ],
        "goNoGo": "Expand per property with a named SOP owner."
      }
    ]
  },
  "education": {
    "title": "Registrar policy assistant, staff-facing first",
    "summary": "For one office, answer routine policy questions from approved handbooks with citations, escalating anything ambiguous to staff.",
    "stages": [
      {
        "kind": "data",
        "title": "Gather approved policy",
        "input": "Handbooks, policies, help desk tickets",
        "activity": "Approved versions only; owners recorded; student records excluded unless permitted",
        "output": "Policy index with owners",
        "owner": "Data engineer with registrar office"
      },
      {
        "kind": "ai",
        "title": "Retrieve and answer",
        "input": "Staff question",
        "activity": "Answer from cited policy; flag ambiguity for escalation",
        "output": "Cited draft answer or escalation flag",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Staff review gate",
        "input": "Draft answer and citations",
        "activity": "Staff verify before replying; ambiguous cases go to a senior administrator",
        "output": "Approved answer or escalation",
        "owner": "Registrar staff and administrators"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved answer",
        "activity": "Sent by staff through existing channels",
        "output": "Recorded response",
        "owner": "Registrar office"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Response times, escalations, survey",
        "activity": "Track time, escalations and citation accuracy against baseline",
        "output": "Policy gap list",
        "owner": "Office lead with Turtledove"
      }
    ],
    "approvalNote": "Admissions, grading and discipline decisions are made by educators and administrators.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one office",
          "Policy currency and privacy review"
        ],
        "goNoGo": "Proceed if policies are current and owned."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Staff-facing assistant",
          "Pilot survey and citation samples"
        ],
        "goNoGo": "Proceed if staff find it accurate; student-facing use is a separate decision."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment for staff",
          "Policy update process"
        ],
        "goNoGo": "Expand to other offices with named policy owners."
      }
    ]
  },
  "professional-services": {
    "title": "Permission-aware precedent search to professional-owned drafts",
    "summary": "For one practice group, find relevant prior work while respecting matter and client access controls, then assemble first drafts professionals edit and sign.",
    "stages": [
      {
        "kind": "data",
        "title": "Index past work with permissions",
        "input": "DMS deliverables, templates, matter metadata",
        "activity": "Read-only; access controls mirrored from DMS",
        "output": "Permission-aware index",
        "owner": "Data engineer with knowledge manager"
      },
      {
        "kind": "ai",
        "title": "Search and assemble",
        "input": "Professional request",
        "activity": "Retrieve permitted precedent; assemble draft from approved templates",
        "output": "Cited results and first draft",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Professional review gate",
        "input": "Draft and sources",
        "activity": "Qualified professional edits, verifies and decides",
        "output": "Professional-owned work product",
        "owner": "Qualified professional"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Signed work product",
        "activity": "Issued under the firm sign-off process",
        "output": "Delivered work under firm controls",
        "owner": "Engagement lead"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Access tests, reviewer ratings",
        "activity": "Run access-control tests; collect usefulness ratings",
        "output": "Permission and retrieval fixes",
        "owner": "Knowledge manager with Turtledove"
      }
    ],
    "approvalNote": "Legal, tax and audit opinions are issued and signed by qualified professionals; hiring decisions stay with people.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of one practice group",
          "Access-control test plan"
        ],
        "goNoGo": "Proceed if DMS permissions can be mirrored reliably."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Read-only precedent search",
          "Access-control test results"
        ],
        "goNoGo": "Proceed only if access tests pass and reviewers find it useful."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment for agreed groups",
          "Draft assembly extension"
        ],
        "goNoGo": "Expand per group after its own access tests."
      }
    ]
  },
  "government-public": {
    "title": "Intake queue routing in a government-controlled environment",
    "summary": "For one internal intake queue, classify and summarize incoming items and suggest routing to caseworkers, who own every determination.",
    "stages": [
      {
        "kind": "data",
        "title": "Controlled intake",
        "input": "Applications, correspondence, policy manuals",
        "activity": "Ingest within the government-controlled environment; access per your security rules",
        "output": "Controlled intake set",
        "owner": "Data engineer with agency IT"
      },
      {
        "kind": "ai",
        "title": "Classify and summarize",
        "input": "Incoming items",
        "activity": "Classify, summarize and suggest routing with cited policy",
        "output": "Draft summary and routing suggestion",
        "owner": "Turtledove pipeline in your environment"
      },
      {
        "kind": "human",
        "title": "Caseworker gate",
        "input": "Summary and suggestion",
        "activity": "Caseworker confirms or reroutes and owns any determination",
        "output": "Confirmed routing",
        "owner": "Caseworker or official"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Confirmed routing",
        "activity": "Item assigned in case management by staff",
        "output": "Assigned case under existing controls",
        "owner": "Intake team"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Routing agreement, backlog trend",
        "activity": "Compare routing agreement and time against baseline",
        "output": "Classification refinements",
        "owner": "Program manager with Turtledove"
      }
    ],
    "approvalNote": "Eligibility, enforcement and benefit determinations are made by caseworkers and officials.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of internal queue",
          "Security and procurement requirements with your teams"
        ],
        "goNoGo": "Proceed if deployment fits your security requirements."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Internal routing suggestions",
          "Routing agreement review"
        ],
        "goNoGo": "Proceed if caseworkers agree with routing and trust summaries."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Deployment in your controlled environment",
          "Public-records and oversight documentation"
        ],
        "goNoGo": "Expand only after oversight review."
      }
    ]
  },
  "nonprofit-social-impact": {
    "title": "Funder report from existing program data",
    "summary": "For one reporting cycle, draft a funder report from program data and past applications, with every data point traceable and beneficiary data minimized.",
    "stages": [
      {
        "kind": "data",
        "title": "Minimized data prep",
        "input": "Program data, field reports, past applications, finance exports",
        "activity": "Minimize and de-identify beneficiary data before use",
        "output": "Minimized source set",
        "owner": "Data engineer with program staff"
      },
      {
        "kind": "ai",
        "title": "Synthesize and draft",
        "input": "Funder template and source set",
        "activity": "Draft sections with source references",
        "output": "Cited draft report",
        "owner": "Turtledove pipeline"
      },
      {
        "kind": "human",
        "title": "Program staff gate",
        "input": "Draft report",
        "activity": "Staff verify numbers and narrative",
        "output": "Approved report",
        "owner": "Program staff and director"
      },
      {
        "kind": "action",
        "title": "Controlled handoff",
        "input": "Approved report",
        "activity": "Submitted by staff to the funder",
        "output": "Submitted report",
        "owner": "Development team"
      },
      {
        "kind": "measure",
        "title": "Measure and refine",
        "input": "Sections kept, traceability",
        "activity": "Track hours and kept sections against baseline",
        "output": "Template improvements",
        "owner": "Program lead with Turtledove"
      }
    ],
    "approvalNote": "Funding decisions are made by program officers and boards; public advocacy statements are written by people.",
    "approach": [
      {
        "phase": "Discovery",
        "deliverables": [
          "Choice of reporting cycle",
          "Beneficiary data minimization plan"
        ],
        "goNoGo": "Proceed if data can be minimized while still supporting the report."
      },
      {
        "phase": "Bounded pilot",
        "deliverables": [
          "Draft report with staff review",
          "Traceability check"
        ],
        "goNoGo": "Proceed if staff keep the drafts and trust the sources."
      },
      {
        "phase": "Deployment",
        "deliverables": [
          "Private deployment for future cycles",
          "Grant drafting extension"
        ],
        "goNoGo": "Expand only with staff ownership of review."
      }
    ]
  }
};
