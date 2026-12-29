# Project description: text for the submission form

Plain text to paste into the hackathon submission form. Each version sits between the
`---` lines; copy only the text between them. Counts are shown so you can check the form's
limits. Every number comes from the fictional demo data (`sample-data/expected.json`) or the
cited FBI IC3 report. The longer write-up, with screenshots, is the repo's `README.md`.

## Tagline

24 words, 152 characters.

---
PayeeGuard: every pound leaving your business, checked. It stops fake invoices and finds forgotten card billers, using one record of who you really pay.
---

## Short version (~150 words)

151 words, 941 characters.

---
Small businesses lose money in two ways they can't see. Fraudsters send invoices that copy a real supplier but carry new bank details: business email compromise, with $2.77 billion in losses reported to the FBI in 2024. And vendors keep billing the business's card: price rises, forgotten trials, unused tools, breached vendors.

PayeeGuard reads a bank statement and builds a payee ledger: who the business pays, how much, and to which bank account and email domain. Invoice Check compares each new invoice with that ledger and gives a Safe, Caution or High risk verdict with plain-English reasons. Spend Audit lists every subscription and flags price rises, breached vendors and likely-unused tools. Each warning comes with a drafted email to verify, cancel or request data deletion.

AI only extracts fields and cleans up names; explainable rules decide. Account numbers are masked before any AI call, and the app also runs fully offline.
---

## Long version (~500 words)

511 words, 3083 characters.

---
PayeeGuard: every pound leaving your business, checked.

The problem. A small business pays money out in two ways, and both leak. The first is invoices paid by bank transfer. Fraudsters send an invoice that looks like a real supplier's, from a look-alike email address, with "new" bank details. This is business email compromise: $2.77 billion in losses were reported to the FBI in 2024 (FBI IC3 2024 Internet Crime Report). A small business has no fraud team to notice that the sort code changed. The second is cards that vendors keep on file: subscriptions creep up in price, free trials turn into full price, tools nobody uses keep billing, and when a vendor is breached nobody remembers it holds the card. PayeeGuard is for owners and office managers of small businesses who pay invoices and subscriptions themselves, with no finance team.

The solution. PayeeGuard reads the business's bank statement and builds one payee ledger: who the business pays, how often, the usual amount, and the bank account and email domain each payee was paid at. Two features check new money against that ledger.

Invoice Check: drop in an invoice PDF and the email it came with. PayeeGuard extracts the supplier, amount, invoice number, bank details and sender domain and runs 8 checks: changed bank details, look-alike or mismatched sender domain, a new payee asking for a large amount, an unusually large amount, urgent wording, duplicate invoices and free webmail senders. It gives a Safe, Caution or High risk verdict, and every warning shows what the ledger expected next to what the invoice says.

Spend Audit: from the same ledger, PayeeGuard lists every subscription and flags price rises, vendors with a reported breach, and likely-unused tools, such as one still billed after a £1 trial.

Drafted actions. Each warning comes with a one-click email the owner checks and sends: a verification request to the supplier's address from the business's own records (never the address on the invoice), a subscription cancellation, or a UK GDPR Article 17 data-deletion request. Replying to the suspicious sender is blocked, and the AI may reword a draft only if a fact check passes.

The demo. On six months of fictional data for a made-up design agency, PayeeGuard flags a fake £1,330.80 invoice from a look-alike domain as High risk, because the supplier was paid 6 times before at a different bank account. Three genuine invoices come back Safe and two unusual ones get Caution. Spend Audit finds 23 subscriptions costing £754.77 a month, 2 price rises (Adobe +40%, Slack +20%), 2 breached vendors and 5 likely-unused tools worth about £981 a year.

How it works. The AI (Claude) only extracts invoice fields and cleans up merchant names; deterministic rules decide every verdict, so each flag can be explained. Account numbers are masked to their last 4 digits before any AI call. Every AI step has a rule-based fallback, so the whole app runs offline with no API key. Built with Next.js, FastAPI, SQLite and the Claude API, with 107 automated tests checked against the demo's known answers.
---
