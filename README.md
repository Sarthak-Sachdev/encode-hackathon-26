# PayeeGuard

**Every pound leaving your business, checked.**

PayeeGuard reads a small business's bank statement, learns who the business normally pays,
and then flags money going out that doesn't fit. It catches **fake invoices** before they are
paid and finds **card billers you forgot about**, using one shared record of every payee: the
*payee ledger*.

Built solo for the Encode hackathon, Open Innovation track (Finance & FinTech · Cybersecurity &
Privacy · AI & Automation).

![PayeeGuard in 10 seconds: a fake invoice is caught before it is paid](demo-video/demo.gif)

_10-second overview ([MP4](demo-video/demo.mp4)) and a [60-second showcase](demo-video/showcase.mp4) of every feature, both made with HyperFrames from `demo-video/`. The full demo walkthrough is in the demo video._

![Invoice Check flags a fake invoice as high risk](deck/assets/app-invoice-fraud.png)

## The problem

A small business pays money out in two ways, and both leak.

1. **Invoices paid by bank transfer.** Fraudsters send an invoice that looks like a real
   supplier's, from a look-alike email address, with "new" bank details. This is business email
   compromise (BEC): **$2.77 billion** in losses were reported to the FBI in 2024
   ([FBI IC3 2024 Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf)).
   A small business has no fraud team to notice that the sort code changed.
2. **Cards that vendors keep on file.** Subscriptions creep up in price, free trials quietly turn
   into full price, tools nobody uses keep billing, and when one of those vendors is breached,
   nobody remembers it has the card.

**Who it's for:** owners and office managers of small businesses that pay invoices and
subscriptions themselves, with no finance team or accounts-payable controls.

## What it does: two features on one payee ledger

Upload a bank statement CSV. PayeeGuard groups messy statement lines into one payee per business
(`PAYPAL *NOTIONLABS`, `NOTION LABS INC SAN FRANCISCO` and `CARD 4421 NOTION.SO` all become
Notion), and records for
every payee how often it is paid, the usual amount, and the bank account and email domain it was
paid at. Both features check new money against that ledger.

![Payee ledger: three statement descriptions merged into one Notion payee](deck/assets/app-payee-notion.png)

### 1. Invoice Check: "should I pay this?"

Drop in an invoice PDF and the email it came with. PayeeGuard extracts the supplier, amount,
invoice number, bank details and sender domain, matches the supplier to the ledger, and runs
**8 explainable checks**:

| Check | Severity |
|---|---|
| Bank details differ from previous payments to this supplier | High |
| Sender domain imitates the supplier's real domain (look-alike) | High |
| Sender domain doesn't match the supplier's known domain | Medium |
| New payee asking for a large amount | Medium |
| Amount far above what this supplier usually charges | Medium |
| Urgent or pressuring wording ("URGENT", "new account", "do not call") | Medium |
| Invoice already paid, already checked, or same amount within 30 days | Medium / Low |
| Sent from a free webmail address | Low |

The verdict is **Safe**, **Caution** or **High risk**, and every warning shows what the ledger
expected ("Previously") next to what this invoice says ("This invoice"). If extraction gets a
field wrong, you can correct it and re-run the checks.

### 2. Spend Audit: "who has my card?"

From the same ledger, PayeeGuard lists every subscription billing the business and flags:
- **price rises** (a new price that has held, compared with the usual price before it);
- **breached vendors**, from a breach list (a fictional local list for the demo; optionally live
  [Have I Been Pwned](https://haveibeenpwned.com/) data);
- **likely-unused tools**: a tool whose job is already covered by a suite you pay for, or one
  still billed after a £1 trial. The owner confirms each with a Used / Not used toggle.

![Spend Audit: monthly spend, breached vendors, price rises and potential savings](deck/assets/app-audit.png)

### 3. Drafted actions: the app drafts, you send

Every warning comes with a one-click email you can edit, copy or open in your email app, plus a
checklist:
- **Verify with the supplier** (Invoice Check, on Caution or High risk): addressed to the
  supplier's contact **from your own records**, never the address on the invoice, and the call
  step uses the phone number from your records. If you type the suspicious sender's domain into
  the To field, the app blocks sending. The checklist ends with reporting fraud to your bank and to
  [Report Fraud](https://www.reportfraud.police.uk/) (which replaced Action Fraud in December 2025).
- **Cancel a subscription** (Spend Audit, likely-unused tools and price rises).
- **Data-deletion request** under UK GDPR Article 17 (Spend Audit, breached vendors and tools you
  marked "Not used"), marked as a template, not legal advice.

PayeeGuard never sends anything itself. Placeholders such as `{{your_name}}` are highlighted for
you to fill in.

![Drafted verification email for the fake invoice, addressed to the real supplier](deck/assets/app-actions-verify.png)

## The demo, in numbers

All demo data is **fictional** and generated deterministically by
[`sample-data/generate.py`](sample-data/generate.py): six months (1 Jul – 28 Dec 2026, 265
transactions) for a made-up design agency, **Northwind Studio Ltd**. The correct answers are in
[`sample-data/expected.json`](sample-data/expected.json), and the tests check the app against
them.

**Invoice Check**, 6 invoices:

| Invoice | Amount | Verdict | Why |
|---|---|---|---|
| Acme Print Ltd ACME-2026-037 | £1,196.40 | Safe | |
| Harbour Office Supplies HOS-11873 | £185.88 | Safe | |
| Kestrel IT Support KIT-2026-013 | £450.00 | Safe | |
| **"Acme Print Ltd" ACME-2026-038** | **£1,330.80** | **High risk** | Bank details changed (paid 6 times before to 20-45-77, now 04-00-75); `acme-prints.co.uk` imitates `acme.co.uk`; urgent wording |
| Global Domain Services GDS-77120 | £1,450.00 | Caution | New payee, large amount; urgent wording |
| Lumen Photography LP-096 | £2,376.00 | Caution | Far above this supplier's usual amount |

**Spend Audit:**
- **23 subscriptions**, **£754.77 a month** (utilities such as broadband and gas are listed
  separately, not counted as subscriptions).
- **2 price rises:** Adobe Creative Cloud £56.98 → £79.97 (+40%, October); Slack £87.75 → £105.30
  (+20%, November).
- **2 breached vendors** (fictional breaches): PixelVault Stock, CloudNest Backup.
- **5 likely-unused tools**, £81.73 a month, **about £981 a year**: Zoom and Dropbox duplicate
  Google Workspace (Meet, Drive); Loom, Grammarly and Typeform are still billed after a £1 trial.

The Dashboard after the demo run: both features and the drafted emails in one place.

![Dashboard: what needs you, Spend Audit figures, recent invoice checks and drafted actions](deck/assets/app-dashboard.png)

A landing page at `/welcome` explains the problem and the two features, with a button into the app.

![Landing page: "Every pound leaving your business, checked." beside the verdict for the fake invoice](deck/assets/app-welcome.png)

## How it works

![Architecture sketch](deck/assets/sketch-architecture.png)

- **The AI extracts; rules decide.** Claude reads invoice fields and cleans up merchant names.
  Every risk verdict comes from deterministic rules in
  [`backend/app/invoice/risk_rules.py`](backend/app/invoice/risk_rules.py), so each flag has a
  plain-English reason and the same
  invoice fields always give the same verdict. Scoring: any High flag
  → High risk; otherwise Medium = 40 points, Low = 15, and 40 or more → Caution.
- **Drafted emails are fact-checked.** Each email starts from a template filled from your data.
  The AI may reword it, but its version is used only if it keeps every fact and adds no number,
  email address, link or domain; otherwise the template is sent to you instead. The AI never
  chooses the recipient.
- **Private by default.** Account numbers are masked to their last 4 digits when the statement
  is parsed, and invoice text is masked before any AI call. The bank details the checks compare come
  from local parsing, never from the model.
- **Works without AI.** Every AI call has a rule-based fallback (regex extraction, a merchant
  directory plus fuzzy matching). `make demo-offline` runs the whole app with no API key and
  gives the expected verdict for all 6 demo invoices.
- **Cheap to run.** Upper estimate under $0.05 of AI per invoice and about $1 a month for a
  typical small business (20 invoices + 1 statement), at published Claude Opus 5.6 prices
  ($4 / $20 per million input / output tokens). Live usage has not been measured yet.

## Quick start

Requirements: Python 3.11+, Node.js 20+, `make` (macOS / Linux / WSL; Windows steps in
[docs/DEMO_RECORDING.md](docs/DEMO_RECORDING.md#windows-without-wsl)).

```bash
git clone https://github.com/Sarthak-Sachdev/encode-hackathon-26.git
cd encode-hackathon-26
make setup          # Python venv + npm install + .env
make demo-offline   # no API key needed: rule-based fallbacks
```

Open http://localhost:3000, go to **Upload** and click **Load the Northwind Studio demo statement**, then try Invoice
Check with the files in `sample-data/invoices/` and `sample-data/emails/`.

With AI: put `ANTHROPIC_API_KEY` in `.env` (or run `ant auth login`), then `make check-llm` to
check every AI step live and `make demo` (or `make dev`) to run the app. API docs:
http://localhost:8000/docs.

```bash
make test    # 107 backend tests + frontend lint
make data    # regenerate the fictional demo data (byte-identical)
```

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Python, FastAPI, SQLModel on SQLite |
| AI | Claude API (official `anthropic` SDK, structured outputs), model `claude-opus-5-6` by default |
| Parsing and matching | pandas (CSV), pdfplumber (PDF), rapidfuzz (fuzzy names and look-alike domains) |
| Tests | pytest, checked against `sample-data/expected.json`; Playwright for deck screenshots |

## Status

| Phase | | Status |
|---|---|---|
| 0 | Setup: backend + frontend skeleton, AI wrapper with fallback | ✅ done |
| 1 | Fictional demo data: statement, invoices, emails, ground truth | ✅ done |
| 2 | Payee ledger: statement upload, merchant clean-up, recurring charges | ✅ done |
| 3 | Invoice Check: field extraction + 8 explainable fraud checks | ✅ done |
| 4 | Spend Audit: subscriptions, price rises, breaches, unused tools | ✅ done |
| 5 | Drafted actions: verification, cancellation, GDPR deletion emails | ✅ done |
| 6 | Polish: demo reliability, edge cases, mobile layout, error messages | ✅ done |
| 6b | Demo video ([how to record](docs/DEMO_RECORDING.md)) and submission | next |

The full plan is in [planning/](planning/README.md).

## Honest limits

- **Demo data only so far.** It has been tested on one fictional business's statement and six
  fictional invoices, not on real customers' data.
- **Statement format:** one CSV layout (UK-style sort code and account number). Other banks'
  exports need a column mapping that isn't built yet. No direct bank connection (Open Banking).
- **Live AI path:** every feature was verified in offline mode, and the AI calls with mocks;
  `make check-llm` runs each AI step for real and needs your own API key.
- **Breach data:** the demo uses a fictional local breach list. The live Have I Been Pwned
  option (`BREACH_SOURCE=hibp`) is off by default.
- **"Likely unused" is a suggestion:** a statement can't show whether anyone logs in, so the
  owner confirms each tool.
- **Single user, local:** no login or multi-company support; data lives in a local SQLite file.
- **Drafted emails:** supplier contacts come from a demo supplier list
  ([`sample-data/suppliers.json`](sample-data/suppliers.json)); for vendors you add the address
  yourself. You fill in your own name and account details before sending.

## Repo layout

```
planning/      phase-by-phase MVP plan (source of truth for scope)
backend/       FastAPI + SQLite + Claude API (Python)
frontend/      Next.js + TypeScript + Tailwind
sample-data/   generate.py and the generated demo files (all fictional)
docs/          DEMO_RECORDING.md, PROJECT_DESCRIPTION.md, QA_PREP.md (pitch script, judge Q&A)
deck/          evaluator deck: PayeeGuard.pptx, rebuilt every phase (make deck)
CLAUDE.md      how AI coding agents work in this repo
```

All companies, people, bank details and breaches in the demo data are made up.
