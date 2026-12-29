# Graph Report - encode-hackathon-26  (2026-12-29)

## Corpus Check
- 95 files · ~46,658 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 870 nodes · 1631 edges · 48 communities (39 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ad3d02b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- csv_parser.py
- api.ts
- capture.mjs
- risk_rules.py
- generate.py
- frontend/package.json
- layout.tsx
- test_ledger.py
- email_drafter.py
- test_invoices.py
- build.js
- Project description: text for the submission form
- compilerOptions
- 00 — Product Overview
- Tasks
- Tasks
- main.py
- Tasks
- normaliser.py
- Phase 5 — Automated Actions
- Phase 1 — Sample Data
- Tasks
- Recording the final demo video
- Payee
- test_audit.py
- Phase 0 — Setup
- planning/README.md
- 01 — Architecture
- MVP Plan — PayeeGuard (working name)
- PayeeGuard
- Session
- components.json
- subscriptions.py
- Evaluator deck
- frontend/README.md
- lib.js
- AGENTS.md
- unused.py
- sketches.js
- test_actions.py
- Phase 2 — Payee Ledger (shared core)
- Session handoff: PayeeGuard
- .mcp.json
- DESIGN_TOOLS.md

## God Nodes (most connected - your core abstractions)
1. `Payee` - 29 edges
2. `Invoice` - 21 edges
3. `api()` - 21 edges
4. `parse_csv()` - 17 edges
5. `Transaction` - 17 edges
6. `Flag` - 16 edges
7. `Context` - 16 edges
8. `compilerOptions` - 16 edges
9. `complete_json()` - 15 edges
10. `money()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `3.5 Verdict & learning` --references--> `RiskAssessment`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/models.py
- `5.1 Drafting service (`actions/email_drafter.py`)` --references--> `DraftAction`  [INFERRED]
  planning/phase-5-automated-actions.md → backend/app/models.py
- `What exists (all tested)` --references--> `Context`  [INFERRED]
  HANDOFF.md → backend/app/invoice/risk_rules.py
- `Phase 4: Spend Audit (done)` --references--> `skip_trials()`  [INFERRED]
  HANDOFF.md → backend/app/ledger/recurring.py
- `Rules for this codebase` --references--> `complete_text()`  [INFERRED]
  CLAUDE.md → backend/app/llm/client.py

## Import Cycles
- None detected.

## Communities (48 total, 9 thin omitted)

### Community 0 - "csv_parser.py"
Cohesion: 0.16
Nodes (12): _find_columns(), parse_amount(), parse_csv(), parse_date(), ParsedRow, ParseResult, StatementFormatError, test_bad_rows_are_skipped_with_reasons() (+4 more)

### Community 1 - "api.ts"
Cohesion: 0.06
Nodes (67): Audit, AuditPage(), mark(), Chip(), FILTERS, DOT, InvoiceCheckPage(), check() (+59 more)

### Community 2 - "capture.mjs"
Cohesion: 0.06
Nodes (30): assets, dbPath, deck, procs, repo, SHOTS, author, dependencies (+22 more)

### Community 3 - "risk_rules.py"
Cohesion: 0.10
Nodes (27): _account(), amount_anomaly(), bank_details_changed(), Context, domain_mismatch(), duplicate_invoice(), Flag, freemail_sender() (+19 more)

### Community 4 - "generate.py"
Cohesion: 0.10
Nodes (16): test_fraud_invoice_uses_new_bank_details(), test_invoices_are_text_pdfs_with_expected_fields(), test_statement_parses_and_covers_six_months(), build_invoice_specs(), build_transactions(), draw_invoice(), InvoiceSpec, main() (+8 more)

### Community 5 - "frontend/package.json"
Cohesion: 0.08
Nodes (31): eslintConfig, dependencies, next@16.5.3, react@19.3.1, react-dom@19.3.1, devDependencies, eslint@^10, eslint-config-next@16.5.3 (+23 more)

### Community 6 - "layout.tsx"
Cohesion: 0.28
Nodes (6): geistMono, geistSans, metadata, RootLayout(), NAV, Sidebar()

### Community 7 - "test_ledger.py"
Cohesion: 0.11
Nodes (17): price_rise(), detect_recurring(), skip_trials(), client(), payees_by_name(), test_demo_reset_loads_the_statement(), test_each_supplier_has_exactly_one_known_bank_account_and_domain(), test_full_account_numbers_are_never_stored_or_returned() (+9 more)

### Community 8 - "email_drafter.py"
Cohesion: 0.07
Nodes (42): _cancel(), _concerns(), _day(), draft(), Draft, DraftError, fact_check(), _gdpr() (+34 more)

### Community 9 - "test_invoices.py"
Cohesion: 0.10
Nodes (10): check(), client(), test_expected_verdict_and_rules(), test_fraud_is_caught_from_the_pdf_alone(), test_fraud_messages_explain_what_changed(), test_invoice_already_paid_on_the_statement_is_a_duplicate(), test_mark_as_verified_teaches_the_ledger(), test_matched_supplier_and_masked_storage() (+2 more)

### Community 10 - "build.js"
Cohesion: 0.10
Nodes (19): applyTheme(), DASHES, fs, loadJSZip(), shown(), SLOTS, themeXml(), { applyTheme } (+11 more)

### Community 11 - "Project description: text for the submission form"
Cohesion: 0.40
Nodes (4): Long version (~500 words), Project description: text for the submission form, Short version (~150 words), Tagline

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "00 — Product Overview"
Cohesion: 0.14
Nodes (13): 00 — Product Overview, Core user stories (MVP), Hole 1: Invoice fraud / Business Email Compromise (BEC), Hole 2: Unseen card billers ("who has my card?"), In (MVP), One-liner, Out (post-hackathon), Privacy principles (part of the pitch) (+5 more)

### Community 14 - "Tasks"
Cohesion: 0.15
Nodes (12): 4.2 Price-change detection (`audit/price_change.py`), 4.3 Breach check (`audit/breach_check.py`), 4.4 "Likely unused" detection, 4.5 Summary endpoint, 4.6 UI: Spend Audit page, 4.7 Dashboard (home), 4.8 Tests, Acceptance criteria (+4 more)

### Community 15 - "Tasks"
Cohesion: 0.25
Nodes (8): 2.1 Statement ingestion (`ingest/`), 2.2 Merchant normalisation (`ledger/normaliser.py`), 2.3 Payee builder (`ledger/payee_builder.py`), 2.4 Recurring detection (`ledger/recurring.py`), 2.5 API + UI, 2.6 Tests, Notes from the build, Tasks

### Community 16 - "main.py"
Cohesion: 0.12
Nodes (11): get_session(), init_db(), reset_db(), demo_reset(), draft_action(), _DraftRequest, health_llm(), lifespan() (+3 more)

### Community 17 - "Tasks"
Cohesion: 0.15
Nodes (13): 3.1 Upload & text extraction, 3.2 Field extraction (`invoice/extractor.py`, LLM), 3.3 Supplier matching, 3.4 Risk rules (`invoice/risk_rules.py`), 3.5 Verdict & learning, 3.6 UI: Invoice Check page, 3.7 Tests, Acceptance criteria (+5 more)

### Community 18 - "normaliser.py"
Cohesion: 0.09
Nodes (12): lookup(), _ask_llm(), clean(), display_name(), fuzzy_groups(), _MerchantBatch, _MerchantLabel, normalise() (+4 more)

### Community 19 - "Phase 5 — Automated Actions"
Cohesion: 0.17
Nodes (11): 5.1 Drafting service (`actions/email_drafter.py`), 5.2 `verify_supplier` specifics (most important), 5.3 `cancel_subscription` & `gdpr_delete`, 5.4 UI, 5.5 Tests, Acceptance criteria, Action types, Deliverables (+3 more)

### Community 20 - "Phase 1 — Sample Data"
Cohesion: 0.18
Nodes (11): 1. Bank statement CSVs (6 months), 2. Supplier profile file, 3. Invoices (PDF), 4. Breach list, 5. Expected-results file, Acceptance criteria, Deliverables, Phase 1 — Sample Data (+3 more)

### Community 21 - "Tasks"
Cohesion: 0.18
Nodes (11): 6.1 Demo reliability, 6.2 UX polish, 6.3 Edge-case sweep, 6.4 Pitch deck (5–7 slides), 6.5 Demo script (3 minutes), 6.5b Final demo video (recorded on your own computer), 6.6 Submission, 6.7 Rehearsal (+3 more)

### Community 22 - "Recording the final demo video"
Cohesion: 0.22
Nodes (9): 1. One-time setup (≈10 minutes), 2. Before every take (pre-flight checklist), 3. Screen and browser setup, 4. Recording tools (all free), 5. Shot list (≈3 minutes, from `planning/phase-6-polish-and-demo.md`), 6. Editing and export, Recording the final demo video, Troubleshooting (+1 more)

### Community 23 - "Payee"
Cohesion: 0.20
Nodes (9): ingest_statement(), Label, _account(), _load_suppliers(), rebuild_ledger(), supplier_record(), MerchantCache, Payee (+1 more)

### Community 24 - "test_audit.py"
Cohesion: 0.05
Nodes (25): _breaches(), find_breach(), hibp_breaches(), _hibp_entry(), _norm(), _same_vendor(), Settings, client() (+17 more)

### Community 25 - "Phase 0 — Setup"
Cohesion: 0.22
Nodes (9): Acceptance criteria, Backend, Deliverables, Dev experience, Frontend, Phase 0 — Setup, Repo & conventions, Risks (+1 more)

### Community 27 - "01 — Architecture"
Cohesion: 0.25
Nodes (8): 01 — Architecture, API (MVP), Data model, LLM usage (keep it to three places), Repo layout (target), Risk engine design, Stack (suggested — swap freely), System diagram

### Community 28 - "MVP Plan — PayeeGuard (working name)"
Cohesion: 0.25
Nodes (8): Build order if time gets tight, Definition of done (MVP), Documents, MVP Plan — PayeeGuard (working name), Original team split (for reference, if others join), Phase overview, Suggested timeline (assumes ~36 working hours; scale proportionally), Team

### Community 29 - "PayeeGuard"
Cohesion: 0.15
Nodes (13): 1. Invoice Check: "should I pay this?", 2. Spend Audit: "who has my card?", 3. Drafted actions: the app drafts, you send, Honest limits, How it works, PayeeGuard, Quick start, Repo layout (+5 more)

### Community 30 - "Session"
Cohesion: 0.18
Nodes (11): get(), audit_overlaps(), check_invoice(), get_invoice(), get_payee(), _invoice(), list_actions(), list_payees() (+3 more)

### Community 31 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, registries, @react-bits (+9 more)

### Community 32 - "subscriptions.py"
Cohesion: 0.18
Nodes (9): breach_message(), audit(), _charges(), _subscription(), summary(), suite_overlap(), trial_date(), audit_subscriptions() (+1 more)

### Community 33 - "Evaluator deck"
Cohesion: 0.50
Nodes (3): At the end of each phase, Evaluator deck, What the judges require (Encode hackathon)

### Community 35 - "frontend/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 38 - "unused.py"
Cohesion: 0.26
Nodes (7): _ai_groups(), overlap_suggestions(), OverlapGroup, OverlapGroups, rule_groups(), test_ai_overlap_suggestions_are_filtered_to_real_subscriptions(), fake()

### Community 40 - "test_actions.py"
Cohesion: 0.15
Nodes (15): client(), draft(), fake_ai(), test_ai_draft_that_fails_the_fact_check_falls_back(), test_ai_wording_is_used_when_the_facts_check_out(), test_cancel_subscription(), test_drafts_are_stored(), test_gdpr_delete_for_a_breached_vendor() (+7 more)

### Community 41 - "Phase 2 — Payee Ledger (shared core)"
Cohesion: 0.40
Nodes (4): Acceptance criteria, Deliverables, Phase 2 — Payee Ledger (shared core), Risks

### Community 45 - "Session handoff: PayeeGuard"
Cohesion: 0.07
Nodes (27): complete_text(), A: Karpathy guidelines, CLAUDE.md — PayeeGuard, Commands, G: gstack (installed in this environment), How we work: the GPAM stack ("four horsemen of AI coding"), M: Matt Pocock's skills, Navigating the code: the graphify graph (use it first) (+19 more)

### Community 46 - ".mcp.json"
Cohesion: 0.50
Nodes (3): npx, 21st, shadcn

## Knowledge Gaps
- **1 isolated node(s):** `npx`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 396 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tasks` connect `Tasks` to `api.ts`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Are the 18 inferred relationships involving `Payee` (e.g. with `_cancel()` and `draft()`) actually correct?**
  _`Payee` has 18 INFERRED edges - model-reasoned connections that need verification._
- **What connects `npx` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05636114911080711 - nodes in this community are weakly interconnected._
- **Why does `4.1 Subscription derivation (`audit/subscriptions.py`)` connect `api.ts` to `Tasks`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `Invoice` (e.g. with `_concerns()` and `draft()`) actually correct?**
  _`Invoice` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `capture.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05537098560354374 - nodes in this community are weakly interconnected._