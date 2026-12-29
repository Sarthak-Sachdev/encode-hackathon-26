# Graph Report - encode-hackathon-26  (2026-12-29)

## Corpus Check
- 85 files · ~38,668 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 746 nodes · 1359 edges · 50 communities (37 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `44aeb745`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- csv_parser.py
- api.ts
- capture.mjs
- risk_rules.py
- generate.py
- frontend/package.json
- main.py
- test_ledger.py
- normaliser.py
- test_invoices.py
- build.js
- payee_builder.py
- compilerOptions
- 00 — Product Overview
- Tasks
- Tasks
- main.py
- Tasks
- extractor.py
- Phase 5 — Automated Actions
- Phase 1 — Sample Data
- Tasks
- Recording the final demo video
- service.py
- test_audit.py
- Phase 0 — Setup
- 01 — Architecture
- MVP Plan — PayeeGuard (working name)
- PayeeGuard (working name)
- config.py
- Payee
- unused.py
- Evaluator deck
- frontend/README.md
- lib.js
- AGENTS.md
- phase-7-stretch-goals.md
- sketches.js
- complete_json
- CLAUDE.md — PayeeGuard
- Session handoff: PayeeGuard
- breach_check.py
- InvoiceReadError

## God Nodes (most connected - your core abstractions)
1. `Payee` - 22 edges
2. `api()` - 19 edges
3. `Invoice` - 17 edges
4. `Transaction` - 17 edges
5. `parse_csv()` - 17 edges
6. `Context` - 16 edges
7. `Flag` - 16 edges
8. `complete_json()` - 16 edges
9. `compilerOptions` - 16 edges
10. `money()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `3.5 Verdict & learning` --references--> `RiskAssessment`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/models.py
- `3.2 Field extraction (`invoice/extractor.py`, LLM)` --references--> `complete_json()`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/llm/client.py
- `Phase 4: Spend Audit (done)` --references--> `skip_trials()`  [INFERRED]
  HANDOFF.md → backend/app/ledger/recurring.py
- `What exists (all tested)` --references--> `Context`  [INFERRED]
  HANDOFF.md → backend/app/invoice/risk_rules.py
- `5.1 Drafting service (`actions/email_drafter.py`)` --references--> `DraftAction`  [INFERRED]
  planning/phase-5-automated-actions.md → backend/app/models.py

## Import Cycles
- None detected.

## Communities (50 total, 13 thin omitted)

### Community 0 - "csv_parser.py"
Cohesion: 0.14
Nodes (14): _find_columns(), parse_amount(), parse_csv(), parse_date(), ParsedRow, ParseResult, StatementFormatError, mask_account() (+6 more)

### Community 1 - "api.ts"
Cohesion: 0.07
Nodes (59): Audit, AuditPage(), mark(), Chip(), FILTERS, DOT, InvoiceCheckPage(), check() (+51 more)

### Community 2 - "capture.mjs"
Cohesion: 0.06
Nodes (30): assets, dbPath, deck, procs, repo, SHOTS, author, dependencies (+22 more)

### Community 3 - "risk_rules.py"
Cohesion: 0.11
Nodes (26): _account(), amount_anomaly(), bank_details_changed(), Context, domain_mismatch(), duplicate_invoice(), Flag, freemail_sender() (+18 more)

### Community 4 - "generate.py"
Cohesion: 0.11
Nodes (16): test_fraud_invoice_uses_new_bank_details(), test_invoices_are_text_pdfs_with_expected_fields(), test_statement_parses_and_covers_six_months(), build_invoice_specs(), build_transactions(), draw_invoice(), InvoiceSpec, main() (+8 more)

### Community 5 - "frontend/package.json"
Cohesion: 0.06
Nodes (39): geistMono, geistSans, metadata, RootLayout(), NAV, Sidebar(), eslintConfig, nextConfig (+31 more)

### Community 6 - "main.py"
Cohesion: 0.18
Nodes (11): get(), audit_overlaps(), audit_subscriptions(), check_invoice(), get_invoice(), health(), _invoice(), list_invoices() (+3 more)

### Community 7 - "test_ledger.py"
Cohesion: 0.11
Nodes (17): price_rise(), detect_recurring(), skip_trials(), client(), payees_by_name(), test_demo_reset_loads_the_statement(), test_each_supplier_has_exactly_one_known_bank_account_and_domain(), test_full_account_numbers_are_never_stored_or_returned() (+9 more)

### Community 8 - "normaliser.py"
Cohesion: 0.12
Nodes (7): lookup(), _ask_llm(), clean(), display_name(), fuzzy_groups(), _MerchantBatch, _MerchantLabel

### Community 9 - "test_invoices.py"
Cohesion: 0.16
Nodes (10): check(), client(), test_expected_verdict_and_rules(), test_fraud_is_caught_from_the_pdf_alone(), test_fraud_messages_explain_what_changed(), test_invoice_already_paid_on_the_statement_is_a_duplicate(), test_mark_as_verified_teaches_the_ledger(), test_matched_supplier_and_masked_storage() (+2 more)

### Community 10 - "build.js"
Cohesion: 0.10
Nodes (19): applyTheme(), DASHES, fs, loadJSZip(), shown(), SLOTS, themeXml(), { applyTheme } (+11 more)

### Community 11 - "payee_builder.py"
Cohesion: 0.15
Nodes (7): Label, normalise(), _account(), _load_suppliers(), rebuild_ledger(), DraftAction, MerchantCache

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
Cohesion: 0.15
Nodes (12): 2.1 Statement ingestion (`ingest/`), 2.2 Merchant normalisation (`ledger/normaliser.py`), 2.3 Payee builder (`ledger/payee_builder.py`), 2.4 Recurring detection (`ledger/recurring.py`), 2.5 API + UI, 2.6 Tests, Acceptance criteria, Deliverables (+4 more)

### Community 16 - "main.py"
Cohesion: 0.12
Nodes (10): get_session(), init_db(), reset_db(), ingest_statement(), demo_reset(), health_llm(), lifespan(), mark_used() (+2 more)

### Community 17 - "Tasks"
Cohesion: 0.15
Nodes (13): 3.1 Upload & text extraction, 3.2 Field extraction (`invoice/extractor.py`, LLM), 3.3 Supplier matching, 3.4 Risk rules (`invoice/risk_rules.py`), 3.5 Verdict & learning, 3.6 UI: Invoice Check page, 3.7 Tests, Acceptance criteria (+5 more)

### Community 18 - "extractor.py"
Cohesion: 0.18
Nodes (10): BankDetails, _between(), _date(), EmailInfo, extract(), extract_fields(), InvoiceFields, parse_email() (+2 more)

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

### Community 23 - "service.py"
Cohesion: 0.26
Nodes (13): domain_of(), pdf_text(), assess(), check_invoice(), _delete(), match_payee(), _norm_name(), recheck() (+5 more)

### Community 24 - "test_audit.py"
Cohesion: 0.14
Nodes (8): client(), _months(), subs(), test_breached_vendors_with_zero_false_flags(), test_likely_unused_and_reasons(), test_price_rise_rule(), test_price_rises_are_adobe_and_slack_only(), test_user_toggle_overrides_the_heuristic_and_persists()

### Community 25 - "Phase 0 — Setup"
Cohesion: 0.22
Nodes (9): Acceptance criteria, Backend, Deliverables, Dev experience, Frontend, Phase 0 — Setup, Repo & conventions, Risks (+1 more)

### Community 27 - "01 — Architecture"
Cohesion: 0.25
Nodes (8): 01 — Architecture, API (MVP), Data model, LLM usage (keep it to three places), Repo layout (target), Risk engine design, Stack (suggested — swap freely), System diagram

### Community 28 - "MVP Plan — PayeeGuard (working name)"
Cohesion: 0.25
Nodes (8): Build order if time gets tight, Definition of done (MVP), Documents, MVP Plan — PayeeGuard (working name), Original team split (for reference, if others join), Phase overview, Suggested timeline (assumes ~36 working hours; scale proportionally), Team

### Community 29 - "PayeeGuard (working name)"
Cohesion: 0.33
Nodes (6): Demo data, PayeeGuard (working name), Quick start, Repo layout, Status, Tests

### Community 31 - "Payee"
Cohesion: 0.26
Nodes (11): breach_message(), audit(), _charges(), _subscription(), summary(), suite_overlap(), audit_summary(), get_payee() (+3 more)

### Community 32 - "unused.py"
Cohesion: 0.21
Nodes (8): _ai_groups(), overlap_suggestions(), OverlapGroup, OverlapGroups, rule_groups(), trial_date(), test_ai_overlap_suggestions_are_filtered_to_real_subscriptions(), fake()

### Community 33 - "Evaluator deck"
Cohesion: 0.50
Nodes (3): At the end of each phase, Evaluator deck, What the judges require (Encode hackathon)

### Community 35 - "frontend/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "complete_json"
Cohesion: 0.23
Nodes (6): complete_json(), complete_text(), _get_client(), llm_enabled(), Rules for this codebase, What exists (all tested)

### Community 45 - "CLAUDE.md — PayeeGuard"
Cohesion: 0.17
Nodes (11): A: Karpathy guidelines, CLAUDE.md — PayeeGuard, Commands, G: gstack (installed in this environment), How we work: the GPAM stack ("four horsemen of AI coding"), M: Matt Pocock's skills, Navigating the code: the graphify graph (use it first), P: pstack principles (+3 more)

### Community 46 - "Session handoff: PayeeGuard"
Cohesion: 0.18
Nodes (10): About the user, Deadline, Environment gotchas (learned the hard way), Key demo numbers (from `expected.json`; keep slides and docs consistent with these), Next (ask the user before starting each), Open items to raise with the user, Phase 4: Spend Audit (done), Session handoff: PayeeGuard (+2 more)

### Community 47 - "breach_check.py"
Cohesion: 0.28
Nodes (4): _breaches(), find_breach(), _norm(), test_breach_matching()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Phase 3 — Invoice Check (headline feature)` connect `Tasks` to `planning/README.md`?**
  _High betweenness centrality (0.315) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `Payee` (e.g. with `audit()` and `_charges()`) actually correct?**
  _`Payee` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `csv_parser.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14333333333333334 - nodes in this community are weakly interconnected._
- **Are the 10 inferred relationships involving `Invoice` (e.g. with `Context` and `assess()`) actually correct?**
  _`Invoice` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06590151795631248 - nodes in this community are weakly interconnected._
- **Are the 8 inferred relationships involving `Transaction` (e.g. with `_charges()` and `_subscription()`) actually correct?**
  _`Transaction` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `capture.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05537098560354374 - nodes in this community are weakly interconnected._