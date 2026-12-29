# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Owners, office managers and bookkeepers of small businesses (2–50 people) and sole traders. They pay
supplier invoices by bank transfer, have a company card with 10–50 recurring charges, and have no
finance team or fraud tooling. They are not security experts. Typical moment: an invoice has just
arrived by email, they are about to pay it, and they want a yes or no they can trust.
Secondary audience (2026-12-29 brief): hackathon judges scoring originality, technical execution,
UI/UX and real-world impact, who may open the app on a laptop or a phone.

## Product Purpose
PayeeGuard learns who a business normally pays from its bank statement, then flags money leaving that
doesn't fit: a fraudulent invoice (business email compromise: changed bank details, a look-alike
domain, pressure) or a card biller nobody is watching (forgotten subscriptions, price rises, breached
vendors). Success: a risky invoice is obvious within 3 seconds, and the owner knows the next step.

## Positioning
Banks check who is sending money. PayeeGuard checks who you are paying, against your own payment
history, before the money leaves. One payee ledger powers both features. Rules decide every verdict
and show their evidence ("previously vs this invoice"); the AI only reads documents and drafts emails.

## Operating Context
Inputs are files the business already has: a bank statement CSV, invoice PDFs and the email (.eml or
pasted text). Desktop browser first, phone second. The demo video is recorded from this UI at
1920×1080 (see docs/DEMO_RECORDING.md). Runs locally with or without AI (`LLM_DISABLED=1`).

## Capabilities and Constraints
- Screens: Dashboard, Upload Statement, Payees (+ detail drawer), Invoice Check, Spend Audit, draft
  email modal; landing page at /welcome (2026-12-29 brief).
- Actions that must keep working: upload, load demo statement, payee filters, drawer, re-run check
  with corrected fields, mark as verified, Used / Not used, drafted emails with the recipient safety
  block (the fraudster's domain can't be the recipient), Reset demo.
- Verdicts: Safe to pay / Caution / High risk. Never shown by colour alone.
- No changes to backend rules, API contracts or demo data during the redesign.
- Terminology: payee, payee ledger, verdict, flag, warning sign, subscription, breached vendor,
  likely unused, drafted email. "Verify with supplier", never "contact sender".

## Brand Commitments
Name: PayeeGuard. Tagline in use: "Every pound leaving your business, checked." Existing mark: a
shield with a tick (frontend/components/Logo.tsx); may be redrawn. Voice: plain British English,
calm and specific, no jargon or fear-mongering (inferred from the existing copy and the brief:
"trustworthy, calm and precise").

## Evidence on Hand
- Demo numbers: sample-data/expected.json only (23 subscriptions, £754.77/month, 2 breached vendors,
  2 price rises, 5 likely unused ≈ £981/year, fake invoice £1,330.80). All demo data is fictional.
- One cited statistic: $2.77B lost to BEC in 2024 (FBI IC3 2024 Internet Crime Report).
- Absent, never fabricate: customers, testimonials, logos of users, uptime, usage counts, pricing.

## Product Principles
1. The verdict first, then the reasons, then the next step.
2. Explain, don't alarm: every warning names its evidence.
3. The app drafts, the person decides and sends.
4. Works with the files you already have; private by default (account numbers masked before AI).

## Accessibility & Inclusion
Risk never by colour alone (icon + label). Keyboard navigable, visible focus, reduced-motion respected,
WCAG AA contrast; Lighthouse accessibility 95+ (2026-12-29 brief).
