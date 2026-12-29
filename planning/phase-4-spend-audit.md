# Phase 4 — Spend Audit ("Who has my card?")

**Goal:** Show every vendor billing the business, how much it costs, and which ones are risky (breached), creeping up (price rises) or wasted (unused).
**Estimate:** ~6 hours · **Depends on:** Phase 2 · **Runs in parallel with:** Phase 3

## Tasks

### 4.1 Subscription derivation (`audit/subscriptions.py`)
- [ ] Recurring payees (from Phase 2) with category `saas` → `Subscription` (utilities are shown in their own small section, not counted as subscriptions; this matches `expected.json`)
- [ ] `monthly_cost` normalised (annual ÷ 12, weekly × 52 ÷ 12)
- [ ] Exclude payroll, rent, tax and income

### 4.2 Price-change detection (`audit/price_change.py`)
- [ ] Compare the last charge with the median of the previous 3 charges
- [ ] Flag if the change is ≥ 10% **and** ≥ £2
- [ ] Message: *"Adobe Creative Cloud went from £56.98 → £79.97 (+40%) in October."*

### 4.3 Breach check (`audit/breach_check.py`)
- [ ] Match payees against `breaches.json` by canonical name and domain (fuzzy)
- [ ] Flag with breach date and data types exposed
- [ ] Message: *"VendorX reported a breach on 2026-09-14 exposing emails and payment card data. Consider replacing the card used with this vendor."*
- [ ] Optional stretch: use the HaveIBeenPwned public breach list API if network access allows, and fall back to the local file

### 4.4 "Likely unused" detection
For an MVP there's no usage data, so combine heuristics with user input:
- [ ] Heuristic suggestions: small steady charge with no related activity, duplicate tools in the same category (e.g. Zoom + Google Meet via Workspace, Dropbox + Google Drive), or charges that started after a free-trial-looking £0/£1 charge
- [ ] LLM-assisted **overlap detection**: send the list of SaaS names and get back groups of overlapping tools with a one-line reason
- [ ] User toggle: **Used / Not used** per subscription (persisted with `PATCH`)

### 4.5 Summary endpoint
- [ ] `GET /api/audit/summary` →
  ```json
  { "monthly_subscription_spend": 412.37, "subscription_count": 23,
    "breached_count": 2, "price_rise_count": 2, "likely_unused_count": 5,
    "potential_monthly_savings": 96.40, "annualised_savings": 1156.80 }
  ```

### 4.6 UI: Spend Audit page
- [ ] **Headline cards:** monthly spend · # subscriptions · # breached · potential annual savings
- [ ] **Bar/donut chart:** spend by category, or the top 10 vendors
- [ ] **Subscription table:** vendor, monthly cost, cadence, next charge, and flag chips (🔴 Breached · 🟠 Price up · ⚪ Likely unused · 🔁 Overlaps with X)
- [ ] Filter chips: *All · Breached · Price rises · Unused*
- [ ] Row actions: **Mark unused**, **Draft cancellation**, **Draft data-deletion request** (wired up in Phase 5)

### 4.7 Dashboard (home)
- [ ] Combine both halves: Spend Audit headline cards + "Recent invoice checks" with verdict badges
- [ ] A single **"Money-out risk"** summary line, e.g. *"2 risky vendors, 1 suspicious invoice, £1,157/yr potential savings"*

### 4.8 Tests
- [ ] Subscription count, monthly total, and the price-rise, breached and unused lists match `expected.json`

## Deliverables
- Spend Audit page and Dashboard with real numbers from the demo data

## Acceptance criteria
- [ ] Headline numbers match the expected results for the demo statement
- [ ] Both price rises and both breached vendors are flagged, with zero false breach flags
- [ ] The page is understandable in 5 seconds: the headline number is obvious

## Risks
- **Unused detection is weak without usage data.** Be honest in the UI ("likely unused, please confirm") and lean on the user toggle.
- **Breach data accuracy.** Fictional or properly cited entries only (see Phase 1).
