# Graph Report - encode-hackathon-26  (2026-12-29)

## Corpus Check
- 79 files · ~34,619 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .ico 1)

## Summary
- 666 nodes · 1145 edges · 45 communities (31 shown, 14 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d80acc70`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- service.py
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
- models.py
- CLAUDE.md — PayeeGuard
- Tasks
- Phase 5 — Automated Actions
- Phase 1 — Sample Data
- Tasks
- Recording the final demo video
- layout.tsx
- Session handoff: PayeeGuard
- Phase 0 — Setup
- 01 — Architecture
- MVP Plan — PayeeGuard (working name)
- PayeeGuard (working name)
- config.py
- directory.py
- health_llm
- Evaluator deck
- audit/page.tsx
- frontend/README.md
- lib.js
- AGENTS.md
- phase-7-stretch-goals.md
- sketches.js

## God Nodes (most connected - your core abstractions)
1. `parse_csv()` - 17 edges
2. `Payee` - 17 edges
3. `Invoice` - 17 edges
4. `Flag` - 16 edges
5. `Context` - 16 edges
6. `compilerOptions` - 16 edges
7. `assess()` - 14 edges
8. `rebuild_ledger()` - 14 edges
9. `complete_json()` - 14 edges
10. `Transaction` - 14 edges

## Surprising Connections (you probably didn't know these)
- `3.5 Verdict & learning` --references--> `RiskAssessment`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/models.py
- `What exists (all tested)` --references--> `Context`  [INFERRED]
  HANDOFF.md → backend/app/invoice/risk_rules.py
- `Rules for this codebase` --references--> `complete_json()`  [INFERRED]
  CLAUDE.md → backend/app/llm/client.py
- `3.2 Field extraction (`invoice/extractor.py`, LLM)` --references--> `complete_json()`  [INFERRED]
  planning/phase-3-invoice-check.md → backend/app/llm/client.py
- `Rules for this codebase` --references--> `complete_text()`  [INFERRED]
  CLAUDE.md → backend/app/llm/client.py

## Import Cycles
- None detected.

## Communities (45 total, 14 thin omitted)

### Community 0 - "service.py"
Cohesion: 0.07
Nodes (38): _find_columns(), parse_amount(), parse_csv(), parse_date(), ParsedRow, ParseResult, StatementFormatError, mask_account() (+30 more)

### Community 1 - "api.ts"
Cohesion: 0.07
Nodes (47): DOT, InvoiceCheckPage(), check(), loadHistory(), STEPS, Dashboard(), FILTERS, PayeesPage() (+39 more)

### Community 2 - "capture.mjs"
Cohesion: 0.06
Nodes (30): assets, dbPath, deck, procs, repo, SHOTS, author, dependencies (+22 more)

### Community 3 - "risk_rules.py"
Cohesion: 0.10
Nodes (27): _account(), amount_anomaly(), bank_details_changed(), Context, domain_mismatch(), duplicate_invoice(), Flag, freemail_sender() (+19 more)

### Community 4 - "generate.py"
Cohesion: 0.11
Nodes (16): test_fraud_invoice_uses_new_bank_details(), test_invoices_are_text_pdfs_with_expected_fields(), test_statement_parses_and_covers_six_months(), build_invoice_specs(), build_transactions(), draw_invoice(), InvoiceSpec, main() (+8 more)

### Community 5 - "frontend/package.json"
Cohesion: 0.08
Nodes (31): eslintConfig, dependencies, next@16.5.3, react@19.3.1, react-dom@19.3.1, devDependencies, eslint@^10, eslint-config-next@16.5.3 (+23 more)

### Community 6 - "main.py"
Cohesion: 0.13
Nodes (15): init_db(), reset_db(), get(), check_invoice(), demo_reset(), get_invoice(), get_payee(), health() (+7 more)

### Community 7 - "test_ledger.py"
Cohesion: 0.14
Nodes (15): detect_recurring(), client(), payees_by_name(), test_demo_reset_loads_the_statement(), test_each_supplier_has_exactly_one_known_bank_account_and_domain(), test_full_account_numbers_are_never_stored_or_returned(), test_llm_labels_are_used_once_then_cached(), test_notion_variants_collapse_and_aws_is_not_amazon() (+7 more)

### Community 8 - "normaliser.py"
Cohesion: 0.11
Nodes (9): _ask_llm(), fuzzy_groups(), _MerchantBatch, _MerchantLabel, complete_json(), complete_text(), _get_client(), What exists (all tested) (+1 more)

### Community 9 - "test_invoices.py"
Cohesion: 0.10
Nodes (10): check(), client(), test_expected_verdict_and_rules(), test_fraud_is_caught_from_the_pdf_alone(), test_fraud_messages_explain_what_changed(), test_invoice_already_paid_on_the_statement_is_a_duplicate(), test_mark_as_verified_teaches_the_ledger(), test_matched_supplier_and_masked_storage() (+2 more)

### Community 10 - "build.js"
Cohesion: 0.10
Nodes (19): applyTheme(), DASHES, fs, loadJSZip(), shown(), SLOTS, themeXml(), { applyTheme } (+11 more)

### Community 11 - "payee_builder.py"
Cohesion: 0.15
Nodes (9): ingest_statement(), clean(), display_name(), Label, normalise(), _account(), _load_suppliers(), rebuild_ledger() (+1 more)

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "00 — Product Overview"
Cohesion: 0.14
Nodes (13): 00 — Product Overview, Core user stories (MVP), Hole 1: Invoice fraud / Business Email Compromise (BEC), Hole 2: Unseen card billers ("who has my card?"), In (MVP), One-liner, Out (post-hackathon), Privacy principles (part of the pitch) (+5 more)

### Community 14 - "Tasks"
Cohesion: 0.14
Nodes (13): 4.1 Subscription derivation (`audit/subscriptions.py`), 4.2 Price-change detection (`audit/price_change.py`), 4.3 Breach check (`audit/breach_check.py`), 4.4 "Likely unused" detection, 4.5 Summary endpoint, 4.6 UI: Spend Audit page, 4.7 Dashboard (home), 4.8 Tests (+5 more)

### Community 15 - "Tasks"
Cohesion: 0.15
Nodes (12): 2.1 Statement ingestion (`ingest/`), 2.2 Merchant normalisation (`ledger/normaliser.py`), 2.3 Payee builder (`ledger/payee_builder.py`), 2.4 Recurring detection (`ledger/recurring.py`), 2.5 API + UI, 2.6 Tests, Acceptance criteria, Deliverables (+4 more)

### Community 16 - "models.py"
Cohesion: 0.23
Nodes (4): get_session(), DraftAction, MerchantCache, RiskAssessment

### Community 17 - "CLAUDE.md — PayeeGuard"
Cohesion: 0.17
Nodes (11): A: Karpathy guidelines, CLAUDE.md — PayeeGuard, Commands, G: gstack (installed in this environment), How we work: the GPAM stack ("four horsemen of AI coding"), M: Matt Pocock's skills, P: pstack principles, Repo layout (+3 more)

### Community 18 - "Tasks"
Cohesion: 0.17
Nodes (12): 3.1 Upload & text extraction, 3.3 Supplier matching, 3.4 Risk rules (`invoice/risk_rules.py`), 3.5 Verdict & learning, 3.6 UI: Invoice Check page, 3.7 Tests, Acceptance criteria, Deliverables (+4 more)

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

### Community 23 - "layout.tsx"
Cohesion: 0.28
Nodes (6): geistMono, geistSans, metadata, RootLayout(), NAV, Sidebar()

### Community 24 - "Session handoff: PayeeGuard"
Cohesion: 0.22
Nodes (8): About the user, Deadline, Environment gotchas (learned the hard way), Key demo numbers (from `expected.json`; keep slides and docs consistent with these), Open items to raise with the user, Phase 4 plan (next), Session handoff: PayeeGuard, Start here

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

### Community 33 - "Evaluator deck"
Cohesion: 0.50
Nodes (3): At the end of each phase, Evaluator deck, What the judges require (Encode hackathon)

### Community 35 - "frontend/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tasks` connect `Tasks` to `normaliser.py`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `Payee` (e.g. with `ingest_statement()` and `Context`) actually correct?**
  _`Payee` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07067307692307692 - nodes in this community are weakly interconnected._
- **Why does `Phase 3 — Invoice Check (headline feature)` connect `Tasks` to `planning/README.md`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `Invoice` (e.g. with `Context` and `assess()`) actually correct?**
  _`Invoice` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06994535519125683 - nodes in this community are weakly interconnected._
- **Why does `complete_json()` connect `normaliser.py` to `service.py`, `main.py`, `CLAUDE.md — PayeeGuard`, `health_llm`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._