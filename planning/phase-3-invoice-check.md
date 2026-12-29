# Phase 3 — Invoice Check (headline feature)

**Goal:** Upload an invoice and, within seconds, get a clear verdict (safe / caution / high risk) with plain-English, evidence-backed reasons.
**Estimate:** ~8 hours · **Depends on:** Phase 2 · **Runs in parallel with:** Phase 4

## Tasks

### 3.1 Upload & text extraction
- [x] `POST /api/invoices`: multipart with the `invoice` PDF, plus optional `email_text` (paste) or `.eml` file
- [x] `pdfplumber` → raw text; reject scanned/image-only PDFs with a friendly message
- [x] Parse email headers if provided: `From`, `Reply-To`, `Return-Path`, `Subject` → sender email + domain

### 3.2 Field extraction (`invoice/extractor.py`, LLM)
- [x] Prompt: invoice text in, strict JSON out:
  ```json
  {
    "supplier_name": "", "supplier_email": "", "invoice_number": "",
    "issue_date": "YYYY-MM-DD", "due_date": "YYYY-MM-DD",
    "amount": 0.0, "currency": "GBP",
    "bank": {"sort_code": "", "account_number": "", "iban": ""},
    "payment_instructions_text": "", "notes_text": ""
  }
  ```
- [x] Validate with Pydantic; on failure retry once (the retry doesn't append the error: `complete_json` only logs it)
- [x] **Regex fallback** for sort code (`\d{2}-\d{2}-\d{2}`), account (8 digits), IBAN, amount, invoice number
- [x] Mask bank details in storage; keep the full value only in memory for comparison

### 3.3 Supplier matching
- [x] Match `supplier_name` → `Payee` using fuzzy name match ≥ 85 **or** a known domain match
- [x] Store `matched_payee_id` (null if new supplier)
- [x] Show in the UI: "Matched to **Acme Print Ltd** (6 previous payments)"

### 3.4 Risk rules (`invoice/risk_rules.py`)
Implement the rules from [01-architecture.md](01-architecture.md#risk-engine-design). Each rule is a pure function `(invoice, payee, ledger) → Flag | None`.

- [x] `BANK_DETAILS_CHANGED` (**High**): compare against `payee.known_bank_accounts`
  - Message: *"Bank details differ from the 6 previous payments to Acme Print Ltd (previously sort code 20-45-77, now 04-00-75)."*
- [x] `LOOKALIKE_DOMAIN` (**High**):
  - Levenshtein ≤ 2 vs known domains
  - Hyphen/TLD tricks: `acme.co.uk` vs `acme-prints.co.uk`, `acme.com`, `acme.co`
  - Homoglyphs: `rn`↔`m`, `0`↔`o`, `1`↔`l`, Cyrillic characters (normalise, then compare)
  - Check **Reply-To** separately; a Reply-To that differs from From is a classic BEC sign
- [x] `DOMAIN_MISMATCH` (Medium)
- [x] `NEW_PAYEE_HIGH_VALUE` (Medium): threshold configurable, default £1,000
- [x] `AMOUNT_ANOMALY` (Medium): > typical + 3σ, or > 2× median
- [x] `URGENCY_LANGUAGE` (Medium): keyword list + regex ("pay today", "urgent", "changed bank", "new account", "final notice", "do not call"); optional LLM classifier on top, but keywords are the baseline (keywords only; the optional AI classifier was not built)
- [x] `DUPLICATE_INVOICE` (Low/Medium)
- [x] `FREEMAIL_SENDER` (Low)

### 3.5 Verdict & learning
- [x] `verdict.py`: aggregate the flags → verdict + score (see the architecture doc)
- [x] Store a `RiskAssessment`
- [x] **"Mark as verified"** button on a safe or verified invoice adds its domain and bank details to the payee's known lists (the ledger learns from it)

### 3.6 UI: Invoice Check page
- [x] Drag-and-drop the PDF, plus an optional "paste the email it came with" textarea
- [x] Loading state with steps: *Reading invoice → Matching supplier → Running 8 checks*
- [x] **Verdict banner:** big coloured badge (green / amber / red) + one-sentence summary
- [x] **Flags list:** severity icon, message, and expandable evidence (side-by-side "Previously" vs "This invoice")
- [x] **Extracted fields card** (lets the user correct a field and re-run)
- [x] CTA on caution/high: **"Verify with supplier"** (shown disabled; wired up in Phase 5)
- [x] History list of checked invoices

### 3.7 Tests
- [x] Every invoice in `expected.json` gets the expected verdict and rule IDs
- [x] Unit tests for each rule, especially look-alike domains (true and false positives)

### Notes from the build
- Bank details always come from the regex: the AI only sees account numbers masked to the last 4 digits, so it can't return the full number.
- `AMOUNT_ANOMALY` uses typical + max(3σ, 10%), capped at 2× typical: Kestrel's fixed £450 fee has σ = 0, so plain 3σ would flag a 1p change.
- `DUPLICATE_INVOICE` checks the statement (an invoice number already paid, e.g. `REF ACME-2026-031`) and earlier checks with different details. Re-checking the same file replaces the earlier check, so demo rehearsals don't flag themselves.
- "Mark as verified" accounts are stored with `"source": "verified_invoice"` and survive the ledger rebuild.

## Deliverables
- End-to-end invoice check with an explainable verdict

## Acceptance criteria
- [x] Fraud invoice A → **high risk** with `BANK_DETAILS_CHANGED`, `LOOKALIKE_DOMAIN`, `URGENCY_LANGUAGE`
- [x] All 3 legitimate invoices → **safe**, with zero high flags
- [ ] Verdict appears in < 8 s with the LLM, < 1 s with `LLM_DISABLED=1` (offline: about 0.1 s, measured; with the LLM: not measured yet, no API key in the build sandbox)
- [x] Every flag message is understandable by a non-technical user

## Risks
- **False positives on legit invoices** undermine trust. Tune thresholds against the sample data, and prefer "caution" over "high" for weak signals.
- **LLM extraction errors.** The regex fallback plus an editable extracted-fields card covers this.
- **Scope creep into OCR.** Out of scope; reject scanned PDFs gracefully.
