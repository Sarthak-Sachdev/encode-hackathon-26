# 01 — Architecture

## Stack (suggested — swap freely)

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui** | Fast, polished UI with little effort |
| Charts | Recharts | Subscription spend charts |
| Backend | **Python + FastAPI** | Best ecosystem for PDF/CSV parsing and string matching |
| DB | **SQLite** via SQLModel / SQLAlchemy | Zero setup, file-based, enough for a demo |
| PDF parsing | `pdfplumber` (text PDFs) | Reliable text extraction |
| CSV parsing | `pandas` | Handles messy bank exports |
| String similarity | `rapidfuzz` | Merchant grouping + look-alike domains |
| LLM | Any hosted LLM API with structured (JSON) output, e.g. Claude | Invoice field extraction, merchant normalisation, email drafting |
| Validation | Pydantic | Validates LLM JSON output |

Alternative if the team is JS-only: Next.js API routes + `pdf-parse` + `papaparse` + `fastest-levenshtein`.

## System diagram

```
┌──────────────────────── Next.js frontend ─────────────────────────┐
│  Upload Statement │ Payee Ledger │ Spend Audit │ Invoice Check     │
└─────────┬──────────────────┬──────────────┬──────────────┬────────┘
          │ REST (JSON)      │              │              │
┌─────────▼──────────────────▼──────────────▼──────────────▼────────┐
│                         FastAPI backend                            │
│                                                                    │
│  ingest/            ledger/             audit/          invoice/   │
│  ├ csv_parser       ├ normaliser*       ├ subscriptions ├ extractor*│
│  └ pii_mask         ├ recurring         ├ price_change  ├ risk_rules│
│                     └ payee_builder     └ breach_check  └ verdict   │
│                                                                    │
│  actions/  email_drafter*            (* = uses LLM)                │
└─────────┬───────────────────────────────────────────┬─────────────┘
          │                                           │
     ┌────▼─────┐                              ┌──────▼──────┐
     │  SQLite  │                              │  LLM API    │
     └──────────┘                              └─────────────┘
          ▲
   data/breaches.json  (curated breach list)
```

## Data model

```text
Transaction
  id, date, raw_description, amount, currency, direction (in/out),
  counterparty_account_masked, payee_id (FK), source_file

Payee                       ← the heart of the product
  id, canonical_name, category (saas / supplier / utility / other),
  known_domains [ ],         e.g. ["acme.co.uk"]
  known_bank_accounts [ ],   e.g. [{sort_code: "20-00-00", acct_last4: "1234"}]
  first_seen, last_seen, txn_count,
  typical_amount, amount_stddev,
  is_recurring, cadence (weekly / monthly / annual / null),
  breach_ids [ ]

Subscription (view or table derived from recurring Payees)
  payee_id, monthly_cost, last_amount, previous_amount,
  price_change_pct, user_marked_unused (bool), next_expected_date

Invoice
  id, uploaded_at, sender_email, sender_domain,
  supplier_name, invoice_number, issue_date, due_date, amount,
  bank_sort_code, bank_account_masked, iban_masked,
  raw_text, matched_payee_id (FK, nullable)

RiskAssessment
  invoice_id, verdict (safe / caution / high_risk), score (0–100),
  flags [ {rule_id, severity, message, evidence} ]

DraftAction
  id, type (verify_supplier / cancel_subscription / gdpr_delete),
  target_payee_id, subject, body, created_at
```

## API (MVP)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/statements` | Upload CSV → parse, normalise, build or update the ledger |
| GET | `/api/payees` | List payees with stats |
| GET | `/api/payees/{id}` | Payee detail and its transactions |
| GET | `/api/audit/summary` | Headline numbers: monthly spend, # subs, # breached, # price rises |
| GET | `/api/audit/subscriptions` | Subscription list with flags |
| PATCH | `/api/audit/subscriptions/{payee_id}` | Mark used / unused |
| POST | `/api/invoices` | Upload PDF (+ optional email text/headers) → extract + assess |
| GET | `/api/invoices/{id}` | Invoice and its RiskAssessment |
| POST | `/api/actions/draft` | `{type, payee_id \| invoice_id}` → drafted email |
| POST | `/api/demo/reset` | Reset the DB and load demo data (essential for the demo) |

## Risk engine design

**Principle: the LLM extracts, rules decide.** The LLM turns messy text into structured fields. Deterministic rules produce the verdict, so the result is explainable, repeatable and trustworthy to judges.

Each rule returns `{rule_id, severity: low|medium|high, points, message, evidence}`.

| Rule ID | Check | Severity |
|---|---|---|
| `BANK_DETAILS_CHANGED` | Supplier matched, but the sort code or account differs from every known account | **High** |
| `LOOKALIKE_DOMAIN` | Sender domain within edit distance ≤2 of a known domain, or homoglyph/TLD swap (`acme.co.uk` → `acme-co.uk`, `acrne.co.uk`) | **High** |
| `NEW_PAYEE_HIGH_VALUE` | No matching payee and amount > threshold (e.g. £1,000) | Medium |
| `AMOUNT_ANOMALY` | Amount > typical + 3σ, or > 2× typical | Medium |
| `URGENCY_LANGUAGE` | "urgent", "today", "new bank", "account under audit", etc. in invoice/email text | Medium |
| `DOMAIN_MISMATCH` | Supplier matched but sender domain not in its known domains (and not look-alike) | Medium |
| `DUPLICATE_INVOICE` | Same invoice number or same amount+supplier in the last 30 days | Low/Med |
| `FREEMAIL_SENDER` | Business supplier sending from gmail/outlook/etc. | Low |

Verdict: any **High** gives `high_risk`. Otherwise score ≥ 40 gives `caution`, and anything lower is `safe`.

## LLM usage (keep it to three places)

1. **Merchant normalisation.** Batch unique raw descriptions, get back `{raw → canonical_name, category}`. Cache results.
2. **Invoice extraction.** Invoice text in, strict JSON schema out (validated with Pydantic, one retry on failure).
3. **Email drafting.** Template + facts in, polite, specific email out.

All LLM inputs pass through `pii_mask` first. All LLM outputs are validated. Each prompt has a **non-LLM fallback** (regex/rules) so the demo still works if the API is slow or down.

## Repo layout (target)

```
/
├── planning/              ← these docs
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── ingest/  ledger/  audit/  invoice/  actions/  llm/
│   │   └── data/breaches.json
│   └── tests/
├── frontend/
│   └── app/  (dashboard, ledger, audit, invoice, components/)
├── sample-data/
│   ├── statements/  invoices/  emails/
│   └── generate.py
└── README.md
```
