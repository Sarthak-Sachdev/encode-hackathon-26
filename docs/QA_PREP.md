# Pitch prep: speaking script and judge Q&A

Evaluation: **30 Dec 2026, 10:00 PM** on Google Meet. **5 min pitch + 3 min Q&A.**
Every number here comes from `sample-data/expected.json` (the demo data) or a cited source,
the same as the deck.

## 1. Speaking script (5:00)

This is the speaker notes of `deck/PayeeGuard.pptx`, word for word, so the deck and the script
can't drift apart. If you change one, change the other (`deck/build.js`, `addNotes`).
About 130 words a minute: read it aloud with a timer at least 3 times.

| Time | Slide | Say |
|---|---|---|
| 0:00–0:15 | 1. Title | A small studio gets an email from a supplier it pays every month. Same logo, same tone: "we've changed banks, please pay today". They pay, and the money is gone. PayeeGuard stops that, and also shows every vendor quietly billing the company card. |
| 0:15–0:45 | 2. Two holes | Hole one is invoice fraud, called business email compromise: $2.77 billion reported to the FBI in 2024 alone. Hole two is the company card: forgotten subscriptions, silent price rises, and vendors that get breached. Small businesses have no fraud team to catch either. |
| 0:45–1:10 | 3. Spot the fake | Two invoices from our demo data. Same logo, same address, a normal amount. The only tells are the email domain, the bank details and the pressure, and a busy owner won't spot them. Software that remembers your history will. |
| 1:10–1:40 | 4. One payee ledger | Upload one bank statement CSV. PayeeGuard cleans and groups every line into payees: a merchant directory, fuzzy matching and one AI call. It spots the 23 monthly subscriptions and remembers that Acme Print was paid 6 times, always to the same account. Both features run on this ledger. |
| 1:40–2:20 | 5. Invoice Check | Drop in the invoice and its email. In under a second: high risk. The bank details differ from the 6 previous payments, the domain imitates acme.co.uk, and the wording is pressure. Each flag shows previously versus this invoice. Genuine invoices come back Safe to pay with a tick; a brand-new supplier asking £1,450 gets caution. Rules decide, so it is explainable and repeatable. |
| 2:20–2:40 | 6. Spend Audit | The same ledger audits the card: about £755 a month on 23 subscriptions in the demo company, 2 breached vendors, 2 price rises (Adobe +40%, Slack +20%), and about £981 a year in tools that look unused. The owner confirms each one. |
| 2:40–3:05 | 7. Drafted actions | A warning is only useful if you act on it. One click drafts the email: here, to Acme's real address from your records, not the look-alike one, with a checklist to call them on the number you already have. The same works for cancelling a subscription and asking a breached vendor to delete your data. PayeeGuard never sends anything, and it won't let you write back to the fraudster. |
| 3:05–3:30 | 8. How it's built | Next.js front end, FastAPI and SQLite behind it, and the Claude API with structured outputs. The AI only extracts: invoice fields and merchant names. Eight deterministic rules decide, so every flag can be explained. Account numbers are masked before anything reaches the AI, and every AI step has a fallback, so it runs offline. 107 automated tests check it against ground truth. |
| 3:30–3:55 | 9. Feasibility and costs | It is cheap to run. Checking an invoice costs under 5 cents of AI, a statement under 7, so a typical small business costs about a dollar a month. Offline mode costs nothing. Hosting is one small server. These are upper estimates from Anthropic's published prices; we haven't metered live calls yet. And it works with the CSV and PDF files businesses already have. |
| 3:55–4:30 | 10. Impact and future | In the demo it stops a £1,331 fake payment and finds £981 a year of waste. It scales simply: the API is stateless and each business has its own ledger. Next we connect Open Banking and accounting software, so there is nothing to upload, and add an inbox add-in. Small businesses pay monthly; accountants and banks can offer it to their clients. |
| 4:30–4:50 | 11. Team | I built this solo, so I covered every role: product, backend, AI and the fraud rules, and the front end. Every phase followed the same loop: plan, failing test first, simplest code, evidence, review. This slide is regenerated from the repo at each phase. |
| 4:50–5:00 | 12. Close | PayeeGuard: every pound leaving your business, checked. Thank you. |

If you show the app live instead of the video, follow the shot list in
[DEMO_RECORDING.md](DEMO_RECORDING.md) and start from a clean state: **Reset demo** (the faint
link at the bottom right of every page) empties the database, like `make demo`.

## 2. Likely judge questions (answer in 20–30 seconds each)

**How is this different from my bank's fraud detection?**
Banks watch who is *sending* money and whether the account was taken over. Here the real owner
is making a payment they mean to make, to the wrong person. That's why banks often can't stop
it. PayeeGuard checks *who you are paying*, against your own payment history, before the money
leaves.

**What about false positives?**
There are two levels, so the response matches the risk. Caution means "take a look"; high risk
is reserved for strong signs: changed bank details, or a look-alike domain. Every flag says
why and shows "previously vs this invoice", so you can dismiss it in seconds. When you verify a
new supplier, its bank account and domain join the ledger, so its next invoice is no longer
treated as a stranger's. In the demo, all 3 genuine invoices are safe and none gets a flag.

**Why not let the AI decide if an invoice is fraud?**
Payment decisions need to be explainable and repeatable. The same invoice always gets the same
verdict, and every flag points to a rule and its evidence. The AI does what it's good at:
reading messy invoices and merchant names. It can't change a verdict, and it never chooses who
an email goes to.

**What happens if the AI is down, or wrong?**
Every AI step has a rule-based fallback, and the whole demo runs with AI switched off
(`make demo-offline`). AI-reworded emails are fact-checked: if the AI changes an amount,
invoice number or address, or adds a link, the template is used instead.

**Privacy: you're sending bank data to an AI?**
Account numbers are masked to the last 4 digits as the statement is read, before anything is
stored or sent to the AI. Only invoice text and merchant names reach the model. Data stays in
the business's own database, and nothing is shared with anyone else. A production version
would add retention limits and deletion; the MVP keeps everything local.

**How does it get data in production? Nobody uploads CSVs.**
Today it works with the CSV and PDF files every bank and supplier already produce: no
partnership needed to start. Next: Open Banking account information (read-only) for the
statement, and an inbox or accounting integration (Xero, QuickBooks) for invoices, so checks
run automatically when an invoice arrives.

**Does it scale?**
The API is stateless and each business has its own ledger, so businesses scale independently.
A 5,000-row statement imports in under a second in our tests. SQLite would move to Postgres for
many businesses; nothing else in the design changes.

**What does it cost to run? Who pays?**
Upper estimates from Anthropic's published prices: under 5 cents per invoice check and under
7 cents per statement, so about a dollar a month for a typical small business. We haven't
metered live calls yet. Business model: a monthly subscription for small businesses, a
multi-client plan for accountants and bookkeepers, and a white-label version for banks.

**Are the breaches and companies real?**
No. The demo company, suppliers and breaches are fictional and generated from a fixed seed, so
the demo gives the same answers every time. An optional switch checks HaveIBeenPwned for real
breaches; it's off for the demo so the numbers stay fixed.

**What was hardest?**
Getting the rules right without false alarms. For example, a simple "price went up" rule
missed Adobe's rise and wrongly flagged AWS's usage-based billing. The rule that works compares
each charge with the median of the previous three, and only flags a new price that has held.

**What would you build next?**
Open Banking, so there's nothing to upload; an email add-in that checks invoices as they
arrive; and the accountant view, with many client businesses in one place.

**Did you build it alone?**
Yes, solo: product, backend, AI, fraud rules and front end. The phase plans, tests and every
commit are in the GitHub repo.
