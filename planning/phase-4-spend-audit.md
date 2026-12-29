# Phase 4 — Spend Audit ("Who has my card?")

**Goal:** Show every vendor billing the business, how much it costs, and which ones are risky (breached), creeping up (price rises) or wasted (unused).
**Estimate:** ~6 hours · **Depends on:** Phase 2 · **Runs in parallel with:** Phase 3

## Tasks

### 4.1 Subscription derivation (`audit/subscriptions.py`)
- [x] Recurring payees (from Phase 2) with category `saas` → `Subscription` (utilities are shown in their own small section, not counted as subscriptions; this matches `expected.json`)
- [x] `monthly_cost` normalised (annual ÷ 12, weekly × 52 ÷ 12)
- [x] Exclude payroll, rent, tax and income (only category `saas` counts)

### 4.2 Price-change detection (`audit/price_change.py`)
- [x] Compare each charge with the median of the 3 charges before it; report the most recent rise, at the first charge at the new price, and only if the new price has held since (later charges within 2%). Checking only the very last charge would miss Adobe (its new price has stood for 3 months); checking every charge without the "held" condition falsely flags usage-billed AWS (£41.18 → £47.31, then back down)
- [x] Flag if the change is ≥ 10% **and** ≥ £2
- [x] Message: *"Adobe Creative Cloud went from £56.98 → £79.97 (+40%) in October."*

### 4.3 Breach check (`audit/breach_check.py`)
- [x] Match payees against `breaches.json` by canonical name and domain (fuzzy)
- [x] Flag with breach date and data types exposed
- [x] Message: *"VendorX reported a breach on 2026-09-14 exposing emails and payment card data. Consider replacing the card used with this vendor."*
- [x] Optional stretch: the HaveIBeenPwned public breach list (`BREACH_SOURCE=hibp`, off by default so the demo stays deterministic). It adds verified breaches from the last 2 years to the local file, and falls back to the local file, with a logged reason, if HIBP can't be reached. Checked live on 2026-12-29: 166 of 1,067 HIBP breaches kept; on the demo data it also flags Vimeo (real HIBP breach, 2026-04-28, email addresses and names), so the breached count becomes 3

### 4.4 "Likely unused" detection
For an MVP there's no usage data, so combine heuristics with user input:
- [x] Heuristic suggestions (`audit/unused.py`): a tool whose job is already in a suite you pay for (Zoom → Google Meet, Dropbox → Google Drive in Google Workspace), and charges that started after a £1 trial (Loom, Grammarly, Typeform; the demo data gained these trial charges in `generate.py`). "Small steady charge with no related activity" is not built: the statement has no activity signal to check
- [x] LLM-assisted **overlap detection**: send the list of SaaS names and get back groups of overlapping tools with a one-line reason. Shown as a suggestion only (the rules decide "likely unused"); falls back to the rule table. Tested with a mock here (a Claude API key can't be used from the build sandbox); `make check-llm` now runs this and every other AI step for real and says "live AI" or "FALLBACK" for each: run it on a machine with the key
- [x] User toggle: **Used / Not used** per subscription (persisted with `PATCH`)

### 4.5 Summary endpoint
- [x] `GET /api/audit/summary` → (plus `GET /api/audit/subscriptions`, `PATCH /api/audit/subscriptions/{payee_id}`, `GET /api/audit/overlaps`)
  ```json
  { "monthly_subscription_spend": 754.77, "subscription_count": 23,
    "breached_count": 2, "price_rise_count": 2, "likely_unused_count": 5,
    "potential_monthly_savings": 81.73, "annualised_savings": 980.76 }
  ```

### 4.6 UI: Spend Audit page
- [x] **Headline cards:** monthly spend · # subscriptions · # breached · potential annual savings
- [x] **Bar/donut chart:** top 10 vendors (plain Tailwind bars)
- [x] **Subscription table:** vendor, monthly cost, cadence, next charge, and flag chips (🔴 Breached · 🟠 Price up · ⚪ Likely unused · 🔁 Overlaps with X)
- [x] Filter chips: *All · Breached · Price rises · Unused*
- [x] Row actions: **Mark unused** (the Used / Not used toggle) works; **Draft cancellation** and **Draft data-deletion request** are shown disabled ("soon") until Phase 5

### 4.7 Dashboard (home)
- [x] Combine both halves: Spend Audit headline cards + "Recent invoice checks" with verdict badges
- [x] A single **"Money-out risk"** summary line, e.g. *"2 risky vendors, 1 suspicious invoice, £981/yr potential savings"*

### 4.8 Tests
- [x] Subscription count, monthly total, and the price-rise, breached and unused lists match `expected.json`

## Deliverables
- Spend Audit page and Dashboard with real numbers from the demo data

## Acceptance criteria
- [x] Headline numbers match the expected results for the demo statement
- [x] Both price rises and both breached vendors are flagged, with zero false breach flags
- [x] The page is understandable in 5 seconds: the headline number is obvious

## Risks
- **Unused detection is weak without usage data.** Be honest in the UI ("likely unused, please confirm") and lean on the user toggle.
- **Breach data accuracy.** Fictional or properly cited entries only (see Phase 1).
