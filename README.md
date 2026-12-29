# PayeeGuard (working name)

**Every pound leaving your business, checked.** PayeeGuard learns who a small business
normally pays from its bank statement, then flags money going out that doesn't fit:

- **Invoice Check:** catches fraudulent invoices (changed bank details, look-alike domains,
  urgency tactics) before you pay. This is business email compromise.
- **Spend Audit:** "who has my card?" Every subscription billing the business, price rises,
  breached vendors and likely-unused tools.
- **Drafted actions:** one-click supplier-verification emails, cancellations and GDPR data-deletion requests.

Hackathon track: Open Innovation · Finance & FinTech · Cybersecurity & Privacy · AI & Automation.

## Quick start

```bash
make setup                 # Python venv + npm install + .env
ant auth login             # or set ANTHROPIC_API_KEY in .env, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
make dev                   # backend http://localhost:8000/docs · frontend http://localhost:3000
```

No API key? `make demo-offline` runs every AI step on its rule-based fallback.

Requirements: Python 3.11+, Node.js 20+, `make` (macOS/Linux/WSL; Windows steps in
[docs/DEMO_RECORDING.md](docs/DEMO_RECORDING.md#windows-without-wsl)).

## Status

| Phase | | Status |
|---|---|---|
| 0 | Setup: backend + frontend skeleton, AI wrapper with fallback | ✅ done |
| 1 | Fictional demo data: statement, invoices, emails, ground truth | ✅ done |
| 2 | Payee ledger | next |
| 3 | Invoice Check | |
| 4 | Spend Audit | |
| 5 | Drafted actions | |
| 6 | Polish + **demo video** ([how to record](docs/DEMO_RECORDING.md)) | |

The full plan is in [planning/](planning/README.md).

## Repo layout

```
planning/      phase-by-phase MVP plan
backend/       FastAPI + SQLite + Claude API (Python)
frontend/      Next.js + TypeScript + Tailwind
sample-data/   generate.py and the generated demo files (all fictional)
docs/          DEMO_RECORDING.md
deck/          evaluator deck: PayeeGuard.pptx, rebuilt every phase (make deck)
CLAUDE.md      how AI coding agents work in this repo (the GPAM stack)
```

## Demo data

`make data` regenerates everything in `sample-data/` deterministically: six months of
transactions for the fictional **Northwind Studio Ltd** (23 subscriptions, 5 suppliers),
three legitimate invoices, a look-alike-domain fraud invoice from "Acme Print Ltd", a fake
domain-renewal notice, and an unusually large invoice. `expected.json` holds the correct
answers and the tests check against it. All companies, people and bank details are made up.

## Tests

```bash
make test
```
