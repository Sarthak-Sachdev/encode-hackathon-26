# Phase 1 — Sample Data

**Goal:** Realistic, fully fake data that makes every feature and every demo moment reproducible.
**Estimate:** ~3 hours · **Depends on:** nothing · **Runs in parallel with:** Phase 0

> Good demo data is half the demo. Build it early and design it **backwards from the demo script** ([phase-6](phase-6-polish-and-demo.md#demo-script-3-minutes)).

## The fake company

**"Northwind Studio Ltd"**, a 12-person design studio (fictional).

> **Status: done.** `sample-data/generate.py` (fixed seed, byte-identical reruns). Subscriptions in `expected.json` are recurring payees with category `saas`; utilities (BT, British Gas) are recurring but reported separately. Invoices are dated 29–30 Dec 2026, just after the statement ends.

## Tasks

### 1. Bank statement CSVs (6 months)
- [x] `sample-data/generate.py` creates `statements/northwind_2026H2.csv` with a fixed random seed
- [x] Columns modelled on a typical UK bank export: `Date, Description, Amount, Balance, Counterparty Sort Code, Counterparty Account`
- [x] Messy, realistic descriptions:
  - `PAYPAL *NOTIONLABS`, `NOTION LABS INC SAN FRANCISCO`, `CARD 4421 NOTION.SO` → all **Notion**
  - `AMZN MKTP UK*2K4`, `AWS EMEA aws.amazon.co` → Amazon vs AWS (must stay separate)
- [x] Include:
  - **~23 subscriptions** (Figma, Adobe CC, Slack, Notion, Google Workspace, Zoom, Dropbox, Canva, Miro, 1Password, a few obscure ones)
  - **2 price rises** (e.g. Adobe £56 → £79, Slack seats increase)
  - **5 "likely unused"** subscriptions (small, steady, no related activity)
  - **2 vendors on the breach list** (fictional breach entries for fictional or obscure vendors; see note below)
  - **4–6 regular suppliers** paid by bank transfer monthly or irregularly, each with **stable bank details**: e.g. "Acme Print Ltd", "Blue Fern Studios", "Harbour Office Supplies"
  - Payroll, rent, HMRC and utilities (realistic noise; categorised but not subscriptions)
  - Incoming client payments (direction = in, ignored by the audit)

### 2. Supplier profile file
- [x] `sample-data/suppliers.json`: ground truth for each supplier: name, real domain, sort code, account, typical amount, invoice-number pattern

### 3. Invoices (PDF)
Generate with `reportlab` or HTML → PDF. Text-based PDFs only.
- [x] **3 legitimate invoices** matching supplier history (expected: **safe**)
- [x] **Fraud invoice A, the headline:** "Acme Print Ltd", same branding, **new bank details**, sent from `accounts@acme-prints.co.uk` (real: `acme.co.uk`), body says "we have recently changed banks, please update and pay today" (expected: **high risk**, ≥3 flags)
- [x] **Fraud invoice B:** unknown supplier "Global Domain Services", £1,450, "domain renewal final notice" (expected: **caution/high**: new payee + high value + urgency)
- [x] **Edge case:** legitimate invoice with an amount 2.5× normal (expected: **caution**, amount anomaly only)
- [x] For each invoice, an accompanying `emails/*.eml` or `.txt` with `From:`, `Reply-To:`, `Subject:` and body (lets us test domain rules without real email integration)

### 4. Breach list
- [x] `backend/app/data/breaches.json`: `[{vendor_canonical_name, domain, breach_date, data_types: ["emails","card_last4",...], source_note}]`
- [x] **Use fictional vendors or clearly labelled sample entries.** Don't make false claims about real companies. If you use real breaches, cite a public source (e.g. HaveIBeenPwned's public breach list) and keep them accurate.

### 5. Expected-results file
- [x] `sample-data/expected.json`: for each invoice, the expected verdict and rule IDs; for the statement, the expected subscription count, monthly total, and lists of price-rise, unused and breached payees. Used as test fixtures in Phases 2–4.

## Deliverables
- `sample-data/` folder with a generator, CSVs, PDFs, emails, suppliers.json, expected.json
- `breaches.json`

## Acceptance criteria
- [x] `python sample-data/generate.py` regenerates everything deterministically
- [x] The CSV opens cleanly in Excel/Sheets and looks like a real bank export
- [x] Fraud invoice A looks convincing next to a legitimate Acme invoice
- [x] No real personal data, real account numbers or false claims about real companies

## Risks
- **Too clean data makes the AI look unnecessary.** Make merchant strings genuinely messy.
- **Too messy data and it can't be parsed in time.** Stick to one CSV format for the MVP.
