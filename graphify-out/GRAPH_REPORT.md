# Graph Report - encode-hackathon-26  (2026-12-29)

## Corpus Check
- 119 files · ~59,986 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .example 1)

## Summary
- 1038 nodes · 2167 edges · 65 communities (54 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 75 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `48a3088c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- csv_parser.py
- test_invoice_rules.py
- capture.mjs
- risk_rules.py
- generate.py
- frontend/package.json
- welcome/page.tsx
- test_ledger.py
- email_drafter.py
- payee_builder.py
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
- app/page.tsx
- service.py
- Phase 0 — Setup
- planning/README.md
- 01 — Architecture
- MVP Plan — PayeeGuard (working name)
- PayeeGuard
- check_invoice
- api
- complete_text
- Evaluator deck
- frontend/README.md
- lib.js
- AGENTS.md
- breach_check.py
- sketches.js
- test_actions.py
- test_audit.py
- CLAUDE.md — PayeeGuard
- Session handoff: PayeeGuard
- unused.py
- cn
- components.json
- Session
- cn
- check_ai.py
- audit/page.tsx
- Product
- invoices/page.tsx
- DESIGN.md — PayeeGuard "Ledger"
- Redesign research (stage 2, 2026-12-29)
- .mcp.json
- DESIGN_TOOLS.md
- test_edge_cases.py
- test_breach_sources.py
- config.py
- hibp

## God Nodes (most connected - your core abstractions)
1. `cn()` - 66 edges
2. `Payee` - 29 edges
3. `api()` - 25 edges
4. `AuditPage()` - 24 edges
5. `react` - 22 edges
6. `Invoice` - 21 edges
7. `Dashboard()` - 20 edges
8. `PayeesPage()` - 20 edges
9. `DraftModal()` - 20 edges
10. `Button()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `3.5 Verdict & learning` --references--> `RiskAssessment`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/models.py
- `5.1 Drafting service (`actions/email_drafter.py`)` --references--> `DraftAction`  [INFERRED]
  planning/phase-5-automated-actions.md → backend/app/models.py
- `Phase 6: polish and demo (done, 2026-12-29)` --references--> `api()`  [INFERRED]
  HANDOFF.md → frontend/lib/api.ts
- `Environment gotchas (learned the hard way)` --references--> `cn()`  [INFERRED]
  HANDOFF.md → frontend/lib/utils.ts
- `3.2 Field extraction (`invoice/extractor.py`, LLM)` --references--> `complete_json()`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/llm/client.py

## Import Cycles
- None detected.

## Communities (65 total, 11 thin omitted)

### Community 0 - "csv_parser.py"
Cohesion: 0.10
Nodes (22): _find_columns(), parse_amount(), parse_csv(), parse_date(), ParsedRow, ParseResult, StatementFormatError, mask_account() (+14 more)

### Community 1 - "test_invoice_rules.py"
Cohesion: 0.16
Nodes (11): is_lookalike(), _label(), _skeleton(), urgency_phrases(), decide(), _flag(), test_genuine_or_unrelated_domains_are_not_lookalikes(), test_lookalike_domains_are_caught() (+3 more)

### Community 2 - "capture.mjs"
Cohesion: 0.06
Nodes (30): assets, dbPath, deck, procs, repo, SHOTS, author, dependencies (+22 more)

### Community 3 - "risk_rules.py"
Cohesion: 0.22
Nodes (15): _account(), amount_anomaly(), bank_details_changed(), Context, domain_mismatch(), duplicate_invoice(), Flag, freemail_sender() (+7 more)

### Community 4 - "generate.py"
Cohesion: 0.06
Nodes (26): check(), client(), test_expected_verdict_and_rules(), test_fraud_is_caught_from_the_pdf_alone(), test_fraud_messages_explain_what_changed(), test_invoice_already_paid_on_the_statement_is_a_duplicate(), test_mark_as_verified_teaches_the_ledger(), test_matched_supplier_and_masked_storage() (+18 more)

### Community 5 - "frontend/package.json"
Cohesion: 0.06
Nodes (41): eslintConfig, dependencies, clsx@^2.1.1, gsap@^3.15.1, lucide-react@^1.96.0, next@16.5.3, radix-ui@^1.10.1, react@19.3.1 (+33 more)

### Community 6 - "welcome/page.tsx"
Cohesion: 0.08
Nodes (31): metadata, mono, RootLayout(), sans, serif, AuditRow(), metadata, Reveal() (+23 more)

### Community 7 - "test_ledger.py"
Cohesion: 0.09
Nodes (22): breach_message(), price_rise(), _subscription(), summary(), suite_overlap(), trial_date(), detect_recurring(), skip_trials() (+14 more)

### Community 8 - "email_drafter.py"
Cohesion: 0.15
Nodes (14): _cancel(), _concerns(), _day(), draft(), Draft, DraftError, fact_check(), _gdpr() (+6 more)

### Community 9 - "payee_builder.py"
Cohesion: 0.17
Nodes (10): ingest_statement(), Label, normalise(), _account(), _load_suppliers(), rebuild_ledger(), supplier_record(), MerchantCache (+2 more)

### Community 10 - "build.js"
Cohesion: 0.10
Nodes (22): applyTheme(), DASHES, fs, loadJSZip(), shown(), SLOTS, themeXml(), A() (+14 more)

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
Cohesion: 0.13
Nodes (14): Subscription, 4.1 Subscription derivation (`audit/subscriptions.py`), 4.2 Price-change detection (`audit/price_change.py`), 4.3 Breach check (`audit/breach_check.py`), 4.4 "Likely unused" detection, 4.5 Summary endpoint, 4.6 UI: Spend Audit page, 4.7 Dashboard (home) (+6 more)

### Community 15 - "Tasks"
Cohesion: 0.15
Nodes (12): 2.1 Statement ingestion (`ingest/`), 2.2 Merchant normalisation (`ledger/normaliser.py`), 2.3 Payee builder (`ledger/payee_builder.py`), 2.4 Recurring detection (`ledger/recurring.py`), 2.5 API + UI, 2.6 Tests, Acceptance criteria, Deliverables (+4 more)

### Community 16 - "main.py"
Cohesion: 0.12
Nodes (10): get_session(), init_db(), reset_db(), demo_reset(), draft_action(), _DraftRequest, lifespan(), mark_used() (+2 more)

### Community 17 - "Tasks"
Cohesion: 0.15
Nodes (13): 3.1 Upload & text extraction, 3.2 Field extraction (`invoice/extractor.py`, LLM), 3.3 Supplier matching, 3.4 Risk rules (`invoice/risk_rules.py`), 3.5 Verdict & learning, 3.6 UI: Invoice Check page, 3.7 Tests, Acceptance criteria (+5 more)

### Community 18 - "normaliser.py"
Cohesion: 0.11
Nodes (6): lookup(), clean(), display_name(), fuzzy_groups(), _MerchantBatch, _MerchantLabel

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

### Community 23 - "app/page.tsx"
Cohesion: 0.16
Nodes (27): InvoiceCheckPage(), check(), loadHistory(), STEPS, ACTION_LABEL, Dashboard(), plural(), Todo (+19 more)

### Community 24 - "service.py"
Cohesion: 0.27
Nodes (12): domain_of(), assess(), check_invoice(), _delete(), match_payee(), _norm_name(), recheck(), result() (+4 more)

### Community 25 - "Phase 0 — Setup"
Cohesion: 0.22
Nodes (9): Acceptance criteria, Backend, Deliverables, Dev experience, Frontend, Phase 0 — Setup, Repo & conventions, Risks (+1 more)

### Community 26 - "planning/README.md"
Cohesion: 0.19
Nodes (5): 1. Speaking script (5:00), 2. Likely judge questions (answer in 20–30 seconds each), Pitch prep: speaking script and judge Q&A, Phase 7 — Stretch Goals (only if time remains), Post-hackathon roadmap (for the pitch's "what's next" slide)

### Community 27 - "01 — Architecture"
Cohesion: 0.25
Nodes (8): 01 — Architecture, API (MVP), Data model, LLM usage (keep it to three places), Repo layout (target), Risk engine design, Stack (suggested — swap freely), System diagram

### Community 28 - "MVP Plan — PayeeGuard (working name)"
Cohesion: 0.25
Nodes (8): Build order if time gets tight, Definition of done (MVP), Documents, MVP Plan — PayeeGuard (working name), Original team split (for reference, if others join), Phase overview, Suggested timeline (assumes ~36 working hours; scale proportionally), Team

### Community 29 - "PayeeGuard"
Cohesion: 0.15
Nodes (13): 1. Invoice Check: "should I pay this?", 2. Spend Audit: "who has my card?", 3. Drafted actions: the app drafts, you send, Honest limits, How it works, PayeeGuard, Quick start, Repo layout (+5 more)

### Community 30 - "check_invoice"
Cohesion: 0.29
Nodes (3): InvoiceReadError, check_invoice(), upload_statement()

### Community 31 - "api"
Cohesion: 0.17
Nodes (16): UploadPage(), BackendStatus(), Health, Item(), PageHeader(), StatementUpload(), loadDemo(), run() (+8 more)

### Community 32 - "complete_text"
Cohesion: 0.33
Nodes (4): complete_text(), _get_client(), Rules for this codebase, What exists (all tested)

### Community 33 - "Evaluator deck"
Cohesion: 0.50
Nodes (3): At the end of each phase, Evaluator deck, What the judges require (Encode hackathon)

### Community 35 - "frontend/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 38 - "breach_check.py"
Cohesion: 0.19
Nodes (7): _breaches(), find_breach(), hibp_breaches(), _hibp_entry(), _norm(), _same_vendor(), test_breach_matching()

### Community 40 - "test_actions.py"
Cohesion: 0.15
Nodes (15): client(), draft(), fake_ai(), test_ai_draft_that_fails_the_fact_check_falls_back(), test_ai_wording_is_used_when_the_facts_check_out(), test_cancel_subscription(), test_drafts_are_stored(), test_gdpr_delete_for_a_breached_vendor() (+7 more)

### Community 41 - "test_audit.py"
Cohesion: 0.14
Nodes (8): client(), _months(), subs(), test_breached_vendors_with_zero_false_flags(), test_likely_unused_and_reasons(), test_price_rise_rule(), test_price_rises_are_adobe_and_slack_only(), test_user_toggle_overrides_the_heuristic_and_persists()

### Community 45 - "CLAUDE.md — PayeeGuard"
Cohesion: 0.15
Nodes (12): A: Karpathy guidelines, CLAUDE.md — PayeeGuard, Commands, G: gstack (installed in this environment), How we work: the GPAM stack ("four horsemen of AI coding"), M: Matt Pocock's skills, Navigating the code: the graphify graph (use it first), P: pstack principles (+4 more)

### Community 46 - "Session handoff: PayeeGuard"
Cohesion: 0.13
Nodes (14): About the user, Deadline, Design tools (added 2026-12-29), Environment gotchas (learned the hard way), Key demo numbers (from `expected.json`; keep slides and docs consistent with these), Next (ask the user before starting each), Open items to raise with the user, Phase 4: Spend Audit (done) (+6 more)

### Community 47 - "unused.py"
Cohesion: 0.29
Nodes (7): _ai_groups(), overlap_suggestions(), OverlapGroup, OverlapGroups, rule_groups(), test_ai_overlap_suggestions_are_filtered_to_real_subscriptions(), fake()

### Community 48 - "cn"
Cohesion: 0.22
Nodes (13): ErrorNote(), Fact(), PayeeDrawer(), Tag(), Sheet(), SheetContent(), SheetDescription(), SheetFooter() (+5 more)

### Community 49 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, registries, @react-bits (+9 more)

### Community 50 - "Session"
Cohesion: 0.17
Nodes (15): audit(), _charges(), get(), audit_overlaps(), audit_subscriptions(), audit_summary(), get_invoice(), get_payee() (+7 more)

### Community 51 - "cn"
Cohesion: 0.11
Nodes (29): DraftModal(), placeholders(), TITLES, PageSkeleton(), SectionTitle(), Dialog(), DialogContent(), DialogDescription() (+21 more)

### Community 52 - "check_ai.py"
Cohesion: 0.20
Nodes (9): _reword(), main(), extract(), pdf_text(), _ask_llm(), complete_json(), llm_enabled(), health_llm() (+1 more)

### Community 53 - "audit/page.tsx"
Cohesion: 0.22
Nodes (13): Attention(), Audit, AuditPage(), mark(), FilterKey, FILTERS, Noticed(), EmptyState() (+5 more)

### Community 54 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 55 - "invoices/page.tsx"
Cohesion: 0.11
Nodes (25): byWeight(), Evidence(), EvidenceRow(), FIELDS, FieldsForm(), InvoiceResultView(), Row(), Stamp() (+17 more)

### Community 56 - "DESIGN.md — PayeeGuard "Ledger""
Cohesion: 0.22
Nodes (8): 1. The idea, 2. Colour, 3. Type, 4. Space, layout, radius, elevation, 5. Motion, 6. Components, 7. Don'ts, DESIGN.md — PayeeGuard "Ledger"

### Community 57 - "Redesign research (stage 2, 2026-12-29)"
Cohesion: 0.33
Nodes (5): Data tables and status (`-d ux`, `-s shadcn`), Palettes (`-d color`: "fintech security trust", "banking fraud alert dashboard"), Redesign research (stage 2, 2026-12-29), Style references (`-d style`: "fintech precise minimal swiss"), Type pairings (`-d typography`: "fintech financial precise trustworthy dashboard tabular numbers")

### Community 58 - ".mcp.json"
Cohesion: 0.50
Nodes (3): npx, 21st, shadcn

### Community 60 - "test_edge_cases.py"
Cohesion: 0.20
Nodes (7): client(), post_statement(), test_binary_file_is_called_not_a_csv(), test_csv_where_every_row_is_unreadable_says_why(), test_header_only_csv_is_rejected_not_imported(), test_invoice_with_no_matching_supplier_and_no_email(), test_large_statement_5000_rows_processes_quickly()

### Community 61 - "test_breach_sources.py"
Cohesion: 0.33
Nodes (7): find(), hibp_entry(), test_check_ai_reports_fallbacks_and_fails_offline(), test_hibp_adds_recent_verified_breaches(), test_hibp_failure_falls_back_to_the_local_list(), test_local_list_is_the_default(), test_short_or_partial_names_do_not_match()

## Knowledge Gaps
- **1 isolated node(s):** `npx`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 440 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Session handoff: PayeeGuard` connect `Session handoff: PayeeGuard` to `email_drafter.py`, `complete_text`?**
  _High betweenness centrality (0.305) - this node is a cross-community bridge._
- **Are the 18 inferred relationships involving `Payee` (e.g. with `_cancel()` and `draft()`) actually correct?**
  _`Payee` has 18 INFERRED edges - model-reasoned connections that need verification._
- **What connects `npx` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `csv_parser.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09986504723346828 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `welcome/page.tsx`, `app/page.tsx`, `api`, `Session handoff: PayeeGuard`, `cn`, `audit/page.tsx`, `invoices/page.tsx`?**
  _High betweenness centrality (0.196) - this node is a cross-community bridge._
- **Should `capture.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05537098560354374 - nodes in this community are weakly interconnected._
- **Why does `Environment gotchas (learned the hard way)` connect `Session handoff: PayeeGuard` to `cn`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._