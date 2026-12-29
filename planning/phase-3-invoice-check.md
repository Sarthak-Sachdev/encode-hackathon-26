# Phase 3 — Invoice Check (headline feature)

**Goal:** Upload an invoice and, within seconds, get a clear verdict (safe / caution / high risk) with plain-English, evidence-backed reasons.
**Estimate:** ~8 hours · **Depends on:** Phase 2 · **Runs in parallel with:** Phase 4

## Tasks

### 3.1 Upload & text extraction
- [ ] `POST /api/invoices`: multipart with the `invoice` PDF, plus optional `email_text` (paste) or `.eml` file
- [ ] `pdfplumber` → raw text; reject scanned/image-only PDFs with a friendly message
- [ ] Parse email headers if provided: `From`, `Reply-To`, `Return-Path`, `Subject` → sender email + domain

### 3.2 Field extraction (`invoice/extractor.py`, LLM)
- [ ] Prompt: invoice text in, strict JSON out:
  ```json
  {
    "supplier_name": "", "supplier_email": "", "invoice_number": "",
    "issue_date": "YYYY-MM-DD", "due_date": "YYYY-MM-DD",
    "amount": 0.0, "currency": "GBP",
    "bank": {"sort_code": "", "account_number": "", "iban": ""},
    "payment_instructions_text": "", "notes_text": ""
  }
  ```
- [ ] Validate with Pydantic; on failure retry once with the error message appended
- [ ] **Regex fallback** for sort code (`\d{2}-\d{2}-\d{2}`), account (8 digits), IBAN, amount, invoice number
- [ ] Mask bank details in storage; keep the full value only in memory for comparison

### 3.3 Supplier matching
- [ ] Match `supplier_name` → `Payee` using fuzzy name match ≥ 85 **or** a known domain match
- [ ] Store `matched_payee_id` (null if new supplier)
- [ ] Show in the UI: "Matched to **Acme Print Ltd** (14 previous payments)"

### 3.4 Risk rules (`invoice/risk_rules.py`)
Implement the rules from [01-architecture.md](01-architecture.md#risk-engine-design). Each rule is a pure function `(invoice, payee, ledger) → Flag | None`.

- [ ] `BANK_DETAILS_CHANGED` (**High**): compare against `payee.known_bank_accounts`
  - Message: *"Bank details differ from the 14 previous payments to Acme Print Ltd (previously sort code 20-45-77, now 04-00-04)."*
- [ ] `LOOKALIKE_DOMAIN` (**High**):
  - Levenshtein ≤ 2 vs known domains
  - Hyphen/TLD tricks: `acme.co.uk` vs `acme-prints.co.uk`, `acme.com`, `acme.co`
  - Homoglyphs: `rn`↔`m`, `0`↔`o`, `1`↔`l`, Cyrillic characters (normalise, then compare)
  - Check **Reply-To** separately; a Reply-To that differs from From is a classic BEC sign
- [ ] `DOMAIN_MISMATCH` (Medium)
- [ ] `NEW_PAYEE_HIGH_VALUE` (Medium): threshold configurable, default £1,000
- [ ] `AMOUNT_ANOMALY` (Medium): > typical + 3σ, or > 2× median
- [ ] `URGENCY_LANGUAGE` (Medium): keyword list + regex ("pay today", "urgent", "changed bank", "new account", "final notice", "do not call"); optional LLM classifier on top, but keywords are the baseline
- [ ] `DUPLICATE_INVOICE` (Low/Medium)
- [ ] `FREEMAIL_SENDER` (Low)

### 3.5 Verdict & learning
- [ ] `verdict.py`: aggregate the flags → verdict + score (see the architecture doc)
- [ ] Store a `RiskAssessment`
- [ ] **"Mark as verified"** button on a safe or verified invoice adds its domain and bank details to the payee's known lists (the ledger learns from it)

### 3.6 UI: Invoice Check page
- [ ] Drag-and-drop the PDF, plus an optional "paste the email it came with" textarea
- [ ] Loading state with steps: *Reading invoice → Matching supplier → Running 8 checks*
- [ ] **Verdict banner:** big coloured badge (green / amber / red) + one-sentence summary
- [ ] **Flags list:** severity icon, message, and expandable evidence (side-by-side "Previously" vs "This invoice")
- [ ] **Extracted fields card** (lets the user correct a field and re-run)
- [ ] CTA on caution/high: **"Verify with supplier"** (wired up in Phase 5)
- [ ] History list of checked invoices

### 3.7 Tests
- [ ] Every invoice in `expected.json` gets the expected verdict and rule IDs
- [ ] Unit tests for each rule, especially look-alike domains (true and false positives)

## Deliverables
- End-to-end invoice check with an explainable verdict

## Acceptance criteria
- [ ] Fraud invoice A → **high risk** with `BANK_DETAILS_CHANGED`, `LOOKALIKE_DOMAIN`, `URGENCY_LANGUAGE`
- [ ] All 3 legitimate invoices → **safe**, with zero high flags
- [ ] Verdict appears in < 8 s with the LLM, < 1 s with `LLM_DISABLED=1`
- [ ] Every flag message is understandable by a non-technical user

## Risks
- **False positives on legit invoices** undermine trust. Tune thresholds against the sample data, and prefer "caution" over "high" for weak signals.
- **LLM extraction errors.** The regex fallback plus an editable extracted-fields card covers this.
- **Scope creep into OCR.** Out of scope; reject scanned PDFs gracefully.
