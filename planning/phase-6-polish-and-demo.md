# Phase 6 — Polish & Demo

**Goal:** A reliable, rehearsed, 3-minute demo and a pitch that maps directly to the judging criteria.
**Estimate:** ~8 hours · **Depends on:** feature freeze (end of Phase 5)

> **Feature freeze starts here.** Only bug fixes, polish and demo work from now on.

## Tasks

### 6.1 Demo reliability
- [x] `POST /api/demo/reset`: wipe the DB, load the demo statement, pre-warm the merchant cache. Add a hidden "Reset demo" button.
  _Done: a faint "Reset demo" link in the footer (asks first) calls `?load=false`, so a take starts empty like `make demo` and opens Upload. No separate cache pre-warm: the upload names all merchants in one batched call._
- [ ] Pre-cache LLM responses for the demo invoices (keyed by file hash) so the demo works offline or if the API is slow
  _Not done: only with the user's go-ahead (2026-12-29); `make demo-offline` already covers an offline demo._
- [x] Full run with `LLM_DISABLED=1` still passes the whole demo script
  _Playwright drove the DEMO_RECORDING.md shot list 3 times in a row with `make demo-offline` and 3 with `make demo` (AI on, no key in the sandbox, so it fell back with a logged reason): all checks passed, no console errors or failed requests._
- [ ] Test on the **actual demo laptop**, screen resolution and browser. Turn off notifications.
- [ ] The final demo video (6.5b) doubles as the backup video

### 6.2 UX polish
- [x] Empty states with an "Upload a statement to get started" prompt
- [x] Loading skeletons and step-by-step progress on invoice checks
  _Step-by-step progress (since Phase 3) and loading text; no skeletons: the pages load in well under a second._
- [x] Consistent colours: green = safe, amber = caution, red = high risk (plus icons, not colour alone, for accessibility)
  _✓ / ! / ✕ on the verdict banner, the dashboard and the invoice history._
- [x] Number formatting (`£1,234.56`) and relative dates
  _Money is formatted throughout; dates stay absolute ("6 Dec 2026"), which reads better for statement history._
- [x] Friendly errors (wrong file type, scanned PDF, empty CSV)
  _New: a header-only CSV is rejected (it used to import 0 rows), a spreadsheet/PDF/image says "isn't a CSV", and a stopped backend says so instead of "Failed to fetch"._
- [x] Product name, logo and favicon
- [x] Privacy note in the footer/onboarding: *"Your files are processed for you only. Account numbers are masked before AI processing."*

### 6.3 Edge-case sweep
- [x] Upload the same statement twice
- [x] Invoice with no matching supplier and no email
- [x] A very large CSV (5k rows) still processes within reason
  _About 0.7 s; `tests/test_edge_cases.py` covers all four 6.3 cases._
- [x] Mobile width doesn't break (judges may open it on a phone)
  _At 390 px every page fits (no sideways scroll); the sidebar becomes a top bar, tables scroll inside their box._

### 6.4 Pitch deck (5–7 slides)
1. **Hook:** "A fake 'we've changed banks' email cost a 12-person studio £18,000." (persona story)
2. **Problem:** two invisible holes: invoice fraud (BEC) and unseen card billers. Use real stats with citations (e.g. FBI IC3 BEC figures, UK Finance APP fraud figures).
3. **Insight:** both are "money leaving to someone who shouldn't get it", and both are solved by knowing your payees.
4. **Product:** screenshot of the ledger feeding Invoice Check and Spend Audit
5. **How it works:** LLM extracts, rules decide (explainable), PII masked
6. **Impact & feasibility:** works with CSV/PDF today; the path to Open Banking + inbox integration; who pays (SMEs, accountants, banks as white-label)
7. **Ask / next steps** + team

### 6.5 Demo script (3 minutes)

| Time | Action | Say |
|---|---|---|
| 0:00 | Title slide | Hook + problem (30 s) |
| 0:30 | Upload the 6-month statement | "Here's Northwind Studio's real-world-messy bank export." |
| 0:45 | Dashboard / Spend Audit fills in | "£755 a month across 23 subscriptions. 2 vendors were breached, 2 raised prices, 5 look unused: about £980 a year back." |
| 1:05 | Click a breached vendor → **Draft GDPR deletion** | "One click, and the request to delete our data is ready." |
| 1:20 | Payees → Acme Print Ltd | "We've paid Acme every month for six months, always to the same account." |
| 1:30 | Invoice Check → upload a **legit** Acme invoice | Green: "Matches history." |
| 1:45 | Upload **fraud invoice A** + paste its email | Red. Read the 3 flags: changed bank details, look-alike domain, urgency. Show "Previously vs this invoice". |
| 2:15 | Click **Verify with supplier** | "It emails the *real* Acme address from our history, never the fraudster's, and tells you to call before paying." |
| 2:30 | Back to the dashboard | "Every pound leaving your business, checked." Impact + close (30 s) |

### 6.5b Final demo video (recorded on your own computer)
Follow [docs/DEMO_RECORDING.md](../docs/DEMO_RECORDING.md): setup, pre-flight checklist, screen setup, recording tools, shot list, export.
- [ ] Fresh clone on the recording laptop → `make setup` → `make demo` works first time
- [ ] `make check-llm` passes, **or** decide to record with `make demo-offline`
- [ ] Record the take following the shot list above (≤3 min)
- [ ] Trim, add captions/title card, export MP4 1080p
- [ ] Upload unlisted (YouTube or Drive); link it in the README and the submission
- [ ] Keep the raw file as the backup video for the live pitch

### 6.6 Submission
- [ ] README: problem, features, screenshots/GIF, architecture diagram, how to run, team
- [ ] Deployed demo link if possible (Vercel for the frontend + Render/Fly/Railway for the backend), or clear local run steps
- [ ] Demo video uploaded
- [ ] All required hackathon submission fields filled

### 6.7 Rehearsal
- [ ] Rehearse ≥3 times with a timer. One person drives, one presents.
- [x] Prepare answers for likely judge questions: see [docs/QA_PREP.md](../docs/QA_PREP.md) (also the 5:00 speaking script)
  - *"How is this different from bank fraud detection?"* Banks check *who is sending*; we check *who you're paying and whether they're real*, before the payment.
  - *"What about false positives?"* Explainable rules; caution vs high; the ledger learns from verified invoices.
  - *"How does it get data in production?"* Open Banking (AIS) + an email/accounting integration (Xero/QuickBooks).
  - *"Privacy?"* Masking before the LLM, minimal retention, no data sharing.
  - *"Business model?"* SME subscription, accountant/bookkeeper multi-client plan, white-label for banks.

## Acceptance criteria
- [x] Demo runs end to end 3 times in a row with no errors, under 3 minutes (scripted run; the recorded take is the user's)
- [ ] Backup video exists
- [x] Every judging criterion is visibly addressed in the pitch (12 slides mapped to the judges' 7 topics, `deck/README.md`)
