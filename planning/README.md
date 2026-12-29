# MVP Plan — PayeeGuard (working name)

> One place that watches every way money leaves a small business: **fraudulent invoices** (phishing / business email compromise) and **unseen card billers** (forgotten subscriptions, breached vendors).

Hackathon track: **Open Innovation**. Domains covered: Finance & FinTech · Cybersecurity & Privacy · AI & Automation.

## Documents

| File | What it covers |
|---|---|
| [00-product-overview.md](00-product-overview.md) | Problem, target user, pitch, scope in/out, success criteria |
| [01-architecture.md](01-architecture.md) | Stack, system diagram, data model, API, risk-rule design |
| [phase-0-setup.md](phase-0-setup.md) | Repo, tooling, skeleton apps, team roles |
| [phase-1-sample-data.md](phase-1-sample-data.md) | Fake company, bank statements, invoices (legit + fraudulent), breach list |
| [phase-2-payee-ledger.md](phase-2-payee-ledger.md) | Statement ingestion, merchant normalisation, recurring detection — **the shared core** |
| [phase-3-invoice-check.md](phase-3-invoice-check.md) | Invoice extraction + fraud risk engine — **the headline demo** |
| [phase-4-spend-audit.md](phase-4-spend-audit.md) | Subscription dashboard, price changes, breach flags, unused detection |
| [phase-5-automated-actions.md](phase-5-automated-actions.md) | AI-drafted verification emails, cancellation & GDPR deletion requests |
| [phase-6-polish-and-demo.md](phase-6-polish-and-demo.md) | UI polish, edge cases, pitch deck, demo script, rehearsal |
| [../docs/DEMO_RECORDING.md](../docs/DEMO_RECORDING.md) | How to record the final demo video on your own computer |
| [phase-7-stretch-goals.md](phase-7-stretch-goals.md) | Only if time remains: email forwarding, Open Banking, WHOIS, etc. |

## Phase overview

```
Phase 0  Setup ───────────┐
Phase 1  Sample data ─────┤  (0 and 1 run in parallel)
                          ▼
Phase 2  Payee Ledger  (shared core — blocks 3 & 4)
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
Phase 3  Invoice Check        Phase 4  Spend Audit     (parallel)
              └───────────┬───────────┘
                          ▼
Phase 5  Automated actions
                          ▼
Phase 6  Polish + demo  ◄── feature freeze before this
                          ▼
Phase 7  Stretch (optional)
```

## Suggested timeline (assumes ~36 working hours; scale proportionally)

| Phase | Est. hours | Cumulative | Priority |
|---|---|---|---|
| 0 — Setup | 2 | 2 | Must |
| 1 — Sample data | 3 (parallel with 0) | 3 | Must |
| 2 — Payee Ledger | 6 | 9 | Must |
| 3 — Invoice Check | 8 | 17 | Must (headline) |
| 4 — Spend Audit | 6 (parallel with 3) | 17 | Must |
| 5 — Automated actions | 4 | 21 | Should |
| 6 — Polish + demo | 8 | 29 | Must |
| Buffer | 7 | 36 | — |
| 7 — Stretch | only from buffer | — | Could |

**Feature freeze:** end of Phase 5, or at 60% of total time — whichever comes first.

## Build order if time gets tight

1. Phase 2 (ledger) → 2. Phase 3 (invoice check) → 3. Phase 6 demo prep → 4. Phase 4 → 5. Phase 5.
The invoice fraud catch is the single most important demo moment; protect it.

## Team

**Solo build.** One person owns every role below; the order in "Build order if time gets tight" matters more than the split. At the end of every phase, rebuild the evaluator deck (`make deck`, see `deck/README.md`).

### Original team split (for reference, if others join)

| Role | Owns |
|---|---|
| Backend / data | Phase 2 ledger, DB, API |
| AI / risk | Invoice extraction, merchant normalisation prompts, risk rules (Phase 3) |
| Frontend | Next.js UI for all screens (Phases 3–4 UI, Phase 6 polish) |
| Product / pitch | Phase 1 sample data, Phase 5 templates, Phase 6 deck + demo script |

For 2–3 people: merge Backend + AI/risk, and Frontend + Product.

## Definition of done (MVP)

- [ ] Upload a bank statement CSV → see a normalised payee ledger and subscription dashboard
- [ ] Upload a legitimate invoice → green, "matches history"
- [ ] Upload a fraudulent invoice → red, with ≥3 specific, human-readable reasons
- [ ] One-click AI-drafted supplier verification email and subscription cancellation/GDPR request
- [ ] Runs end-to-end on demo data in under 3 minutes, with no manual DB edits
- [ ] Final demo video recorded on the presenter's own computer ([docs/DEMO_RECORDING.md](../docs/DEMO_RECORDING.md))
