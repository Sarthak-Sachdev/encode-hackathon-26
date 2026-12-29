# 00 — Product Overview

## One-liner

PayeeGuard learns who your business normally pays, then flags any money leaving that doesn't fit: a fraudulent invoice, or a vendor quietly billing your card.

## The problem

Small businesses lose money through two holes they can't see.

### Hole 1: Invoice fraud / Business Email Compromise (BEC)
- A fraudster compromises or spoofs a supplier's email and sends a real-looking invoice with **changed bank details**.
- The SME pays, the money is gone, and the real supplier is still owed.
- The FBI IC3 reports BEC losses in the **billions of dollars per year**, making it one of the costliest cybercrimes. SMEs have no fraud team and no accounts-payable controls.

### Hole 2: Unseen card billers ("who has my card?")
- The company card pays dozens of SaaS tools, free trials that became paid plans, and vendors nobody remembers signing up for.
- Some of those vendors have had **data breaches**, so the card details and company data they hold are at risk.
- Prices go up quietly. Nobody notices.

### Why they belong together
Both are about the same question: **"Should this money be leaving my business, to this payee, in this way?"** Both run on the same core asset, a **trusted payee ledger** built from transaction history.

## Target user

**Primary:** Owner or office manager of a 2–50-person business, or a freelancer / sole trader.
- Pays supplier invoices by bank transfer
- Has a company card with 10–50 recurring charges
- Has no finance team and no fraud tooling

**Persona:** *Priya, runs a 12-person design studio.* She pays ~15 supplier invoices a month and has no idea how many SaaS subscriptions are on the company card. Last year a friend's business lost £18k to a fake "we've changed banks" invoice.

## Core user stories (MVP)

1. As Priya, I upload my bank statement and **see every payee I pay**, grouped cleanly and with recurring charges detected.
2. As Priya, I see **how much I spend on subscriptions each month**, which ones went up in price, and which vendors have been breached.
3. As Priya, I upload a new invoice and get a **clear verdict (safe / caution / high risk)** with plain-English reasons.
4. As Priya, when something is risky, the app **drafts the email** I need to send: verify bank details, cancel a subscription, or request data deletion.

## Scope

### In (MVP)
- Bank statement **CSV** upload (one or two formats)
- Invoice **PDF** upload (text-based PDFs; optional pasted email text)
- Merchant name normalisation and recurring-charge detection
- Invoice field extraction with an LLM
- **Deterministic, explainable** risk rules
- Subscription dashboard with price-change and breach flags
- AI-drafted emails (verification, cancellation, GDPR Article 17 deletion)
- Single user, local SQLite, no auth (or a trivial demo login)

### Out (post-hackathon)
- Live Open Banking connections
- Real inbox integration (Gmail/Outlook)
- Multi-user, roles, approval workflows
- Scanned invoices that need OCR
- Actually sending emails or cancelling subscriptions automatically

## Privacy principles (part of the pitch)
- Statements and invoices are processed **locally/server-side for this user only**. No data is shared.
- Before any LLM call, **strip or mask PII**: account numbers become `****1234` and personal names are removed where not needed.
- Raw uploads can be deleted after parsing; only the derived ledger is kept.
- Every risk flag is **explainable**. No black-box score.

## Success criteria (judging checklist mapping)

| Judging criterion | How we hit it |
|---|---|
| Originality | Combines AP fraud detection and spend/exposure audit on one payee ledger |
| Practical relevance | Real, costly SME problems with no affordable tooling |
| Technical execution | LLM extraction + deterministic risk engine + look-alike domain detection |
| Usability | Upload → verdict in seconds; plain-English reasons; one-click drafted emails |
| Feasibility | CSV/PDF inputs only; no bank partnerships needed for MVP |
| Real-world impact | Prevents a single £10k+ loss; recovers £100s/month in waste |
