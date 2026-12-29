# Phase 2 — Payee Ledger (shared core)

**Goal:** Turn a raw bank statement into a clean, trusted list of payees with history. Both the Invoice Check and the Spend Audit depend on it.
**Estimate:** ~6 hours · **Depends on:** Phase 0, Phase 1 · **Blocks:** Phases 3 and 4

## Tasks

### 2.1 Statement ingestion (`ingest/`)
- [ ] `POST /api/statements`: accept a CSV upload
- [ ] `csv_parser.py`: map columns → `Transaction` (date, description, amount, direction, counterparty sort code / account)
  - Handle `£1,234.56`, negative-vs-separate debit/credit columns, and `DD/MM/YYYY` dates
- [ ] `pii_mask.py`: mask account numbers to last 4 (`****1234`) before storage and before any LLM call
- [ ] Deduplicate on `(date, amount, raw_description)` so re-uploading is safe
- [ ] Return an ingestion summary: rows parsed, rows skipped (with reasons), date range

### 2.2 Merchant normalisation (`ledger/normaliser.py`)
Three-stage pipeline, cheapest first:
- [ ] **Rule clean-up:** strip prefixes/suffixes (`PAYPAL *`, `CARD 4421`, `SQ *`, trailing city/country, reference numbers), uppercase, collapse whitespace
- [ ] **Fuzzy grouping:** `rapidfuzz` token-set ratio ≥ 85 to group cleaned strings
- [ ] **LLM pass:** send unique cleaned strings in **one batched call** → `[{raw, canonical_name, category}]`
  - Categories: `saas`, `supplier`, `utility`, `payroll`, `tax`, `rent`, `income`, `other`
  - Cache in a `merchant_cache` table so the LLM is never asked about the same string twice
  - Fallback if the LLM is off: use the fuzzy group's most common cleaned string, category `other`
- [ ] Bank transfers: group primarily by **counterparty account + name**, not just description

### 2.3 Payee builder (`ledger/payee_builder.py`)
- [ ] Create or update a `Payee` per canonical name: first/last seen, txn count, typical amount (median), std dev
- [ ] Record **known_bank_accounts** from transfer transactions (critical for Phase 3)
- [ ] Seed **known_domains** from `suppliers.json` for the demo (in the real product these come from past invoices; see Phase 3.5)

### 2.4 Recurring detection (`ledger/recurring.py`)
- [ ] For each payee, compute the gaps between charges and classify cadence:
  - weekly (6–8 days), monthly (27–33 days), annual (350–380 days)
- [ ] `is_recurring = true` if ≥3 charges (≥2 for annual) with a consistent cadence **and** amount variance < 20%
- [ ] Predict `next_expected_date`

### 2.5 API + UI
- [ ] `GET /api/payees` (filters: category, recurring), `GET /api/payees/{id}`
- [ ] Frontend **Upload Statement** page: drag-and-drop with an ingestion summary toast
- [ ] Frontend **Payees** page: table showing name, category badge, # payments, typical amount, cadence, last seen, known bank account (masked)
- [ ] Payee detail drawer: transaction history plus the raw descriptions that were merged (shows off the normalisation)

### 2.6 Tests
- [ ] Using `expected.json`: the Notion variants collapse to one payee; Amazon ≠ AWS
- [ ] Recurring count matches expected (±1)
- [ ] Each supplier has exactly one known bank account

## Deliverables
- Working upload → ledger pipeline
- Payees page showing clean, grouped data

## Acceptance criteria
- [ ] Uploading the 6-month demo CSV produces the correct payee set in under 10 s
- [ ] ≥90% of demo merchant strings are normalised correctly
- [ ] Works with `LLM_DISABLED=1` (with lower quality, but no crash)
- [ ] Re-uploading the same file doesn't duplicate anything

## Risks
- **Over-merging** (Amazon vs AWS). Add an exception list and check the payee detail view.
- **LLM latency on many strings.** Batch them and cache, and pre-warm the cache for the demo data.
