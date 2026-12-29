# Session handoff: PayeeGuard

_Last updated: 2026-12-29, after the full "Ledger" visual redesign (on top of Phase 6). Next: the user records the demo video, rehearses with `docs/QA_PREP.md` and submits._

## Start here
1. Read `CLAUDE.md` (workflow rules and the GPAM stack) and `planning/README.md`.
2. PRs #2–#7 (Phases 0–3, deck, graph) are merged into `main`; Phase 4 is in its own PR. Start the new phase's branch from the latest `main` (`git fetch origin main` first: a local `origin/main` can be stale). The user opens a PR per stage and merges it themselves, often while work continues: before each push, check the PR's state with `gh api repos/Sarthak-Sachdev/encode-hackathon-26/pulls/<n>`, and if it was merged, rebase onto `main` and open a new PR.
3. Phases 0–6 (polish) and the project description are done. Feature freeze is on: only bug fixes, polish and demo work. What's left is the user's: demo video, rehearsal, submission (see Next below).
4. Read the memory notes too (hackathon rules, deck and solo-team notes).
5. Find your way round the code with the **graphify graph** (`graphify-out/`, see CLAUDE.md): start from `GRAPH_REPORT.md`, then `graphify def / callers / tests / outline` instead of reading whole files. Refresh it with `make graph` at the end of every phase. The user asked for this, and for a GitHub sync check each phase.

## Deadline
Evaluation: **30 Dec 2026, 10:00 PM**, 5 min pitch + 3 min Q&A. Mandatory submissions: GitHub link, demo video, project description, PPT. Rules and slide mapping: `deck/README.md`. The user wants **each stage perfect before moving to the next**: finish, verify, update the deck, then ask before starting the next phase.

Still to do before the deadline (all the user's): record the demo video (`docs/DEMO_RECORDING.md`), run `make check-llm` once with their key, rehearse with `docs/QA_PREP.md`, submit.

## Design tools (added 2026-12-29)
See `docs/DESIGN_TOOLS.md` (what persists, what a new session must reinstall) and CLAUDE.md (Impeccable is the default). Added at the user's request for the website.

## About the user
- **Solo team**, building for the Encode hackathon (Open Innovation track). Usually **away from their computer**, following in the Claude app, so send deliverables as files (`SendUserFile`, status `proactive`).
- They will **record the final demo video themselves on their own computer**: keep `docs/DEMO_RECORDING.md` accurate, and make sure `make setup && make demo` works from a fresh clone.
- They want the **evaluator deck updated at the end of every phase**, using real screenshots where the feature works and Excalidraw-style sketches, captioned as concepts, where it doesn't (`deck/README.md`). Send them the new `.pptx` each time.
- They asked for the **GPAM stack** in CLAUDE.md. Only **gstack** is confirmed: its skills are installed here. P = pstack (Lauren Tan), A = Karpathy guidelines and M = Matt Pocock's skills are my interpretation, from GitHub search; the source guide (gennaroautomates.com) was blocked. **Ask the user to confirm P/A/M** if they haven't.

## What exists (all tested)
| Area | State |
|---|---|
| `planning/` | Phases 0–7 with tasks, acceptance criteria, risks. Phase 0 and 1 boxes ticked (a few honest leftovers unticked). |
| `backend/` | FastAPI + SQLModel. Tables for every model in `planning/01-architecture.md`. `app/llm/client.py`: `complete_json` / `complete_text` with mandatory fallback; `LLM_DISABLED=1` forces fallbacks. Endpoints: `/api/health`, `/api/health/llm`, `POST /api/statements`, `GET /api/payees` (`?category=&recurring=`), `GET /api/payees/{id}`, `POST /api/demo/reset` (wipes and loads the demo statement; `?load=false` only wipes), `POST /api/invoices` (PDF + optional `email_file` .eml or `email_text`), `GET /api/invoices`, `GET /api/invoices/{id}`, `POST /api/invoices/{id}/recheck` (corrected fields), `POST /api/invoices/{id}/verify`. 107 pytest tests pass. Spend Audit endpoints: see Phase 4 below; drafted actions: Phase 5 below. |
| Invoice Check (Phase 3) | `invoice/extractor.py` (pdfplumber text, email parsing, regex fields; AI extraction on masked text, regex fills gaps and supplies bank details) → `invoice/service.py` (supplier match: known domain, else name ratio ≥ 85) → `invoice/risk_rules.py` (8 pure rules over a `Context`) → `invoice/verdict.py`. All 6 demo invoices give the expected verdict and rule IDs. |
| Ledger (Phase 2) | `ingest/csv_parser.py` + `pii_mask.py` (accounts masked to last 4 on parse) → `ingest/statement.py` (dedupe on date+amount+description) → `ledger/payee_builder.py` rebuilds every payee from all transactions on each upload. Naming: `ledger/directory.py` (seed directory) → `merchant_cache` → clean-up + rapidfuzz → one batched AI call (`ledger/normaliser.py`). Transfers group by sort code + last 4; supplier names/domains from `sample-data/suppliers.json`. `ledger/recurring.py`: weekly/monthly/annual, CV < 20% (utilities exempt). |
| `frontend/` | Next.js 16 + Tailwind v4 + shadcn/ui (Radix) restyled to `DESIGN.md` ("Ledger", see the Redesign section). Top-nav shell, `/welcome` landing page; backend/AI status lives in the footer. Before the redesign: `/upload` (drag-and-drop + summary toast + "Load demo statement"); `/payees` (filters, table, detail drawer with merged raw descriptions). `/invoices` (drop the PDF and .eml together or paste the email, verdict banner, flags with Previously/This invoice evidence, editable fields + re-run, Mark as verified, history). `/audit` Spend Audit and a real Dashboard (Phase 4). `devIndicators: false` hides the dev badge. |
| `sample-data/` | `generate.py` (seed 42, byte-identical reruns) → fictional Northwind Studio statement (265 txns, Jul–Dec 2026), 6 invoice PDFs + `.eml`, `suppliers.json`, `expected.json` (ground truth), `backend/app/data/breaches.json` (fictional). |
| `deck/` | `make deck` = `capture.mjs` (Playwright screenshots on ports 8010/3010, offline mode, throwaway DB) → `sketches/render.mjs` (rough.js + Caveat) → `build.js` (pptxgenjs, 11 slides mapped to the judges' 7 required topics, timed speaker notes for a 5-minute pitch; see `deck/README.md`). `status.json` drives the progress slide. |
| `README.md`, `docs/PROJECT_DESCRIPTION.md` | Project description for evaluators and the submission form (see below). |
| `docs/DEMO_RECORDING.md` | Setup, pre-flight checklist, recording tools, shot list, export, Windows steps. |
| `Makefile` | `setup dev test data demo demo-offline check-llm deck clean`. |

## Key demo numbers (from `expected.json`; keep slides and docs consistent with these)
- 23 SaaS subscriptions, **£754.77/month**. Utilities (BT, British Gas) are recurring but *not* counted as subscriptions.
- Price rises: Adobe £56.98 → £79.97 (Oct, +40%), Slack £87.75 → £105.30 (Nov, +20%).
- Breached (fictional): PixelVault Stock, CloudNest Backup.
- Likely unused: Zoom, Dropbox, Loom, Grammarly, Typeform → £81.73/month ≈ **£981/year**.
- Acme Print Ltd: paid 6 times to **20-45-77 / 43917265**, domain `acme.co.uk`.
- Fraud invoice ACME-2026-038, **£1,330.80**, from `acme-prints.co.uk`, bank 04-00-75 / 29384756 → expected `high_risk` with BANK_DETAILS_CHANGED, LOOKALIKE_DOMAIN, URGENCY_LANGUAGE.
- Other invoices: 3 legit → `safe`; Global Domain Services £1,450 → `caution` (NEW_PAYEE_HIGH_VALUE, URGENCY_LANGUAGE); Lumen £2,376 → `caution` (AMOUNT_ANOMALY).
- Scoring decided in Phase 1 design: any High flag → high_risk; else score ≥ 40 → caution. Medium = 40 points, Low = 15 (so one Medium = caution).

## Phase 4: Spend Audit (done)
- `backend/app/audit/`: `subscriptions.py` derives everything from `Payee` + `Transaction` on each request (no Subscription table). It uses `price_change.py`, `breach_check.py` and `unused.py`. The only stored state is the Used / Not used toggle (`Payee.user_marked_unused`), and it survives a ledger rebuild.
- Endpoints: `GET /api/audit/summary`, `GET /api/audit/subscriptions` (with utilities), `PATCH /api/audit/subscriptions/{payee_id}` `{"used": true|false|null}` (null clears it), `GET /api/audit/overlaps` (AI suggestion; falls back to the rule table, never decides).
- **Price-rise rule:** compare each charge with the median of the 3 before it (≥10% and ≥£2), report it at the first charge at the new price, and only if that price has held (later charges within 2%). The plain "last charge" rule misses Adobe; checking every charge without "held" flags AWS.
- **Likely-unused rules** (the user chose these on 2026-12-29):
  - Overlap: the tool's job is already in a suite you pay for (`SUITE_OVERLAPS`: Zoom → Google Meet, Dropbox → Google Drive).
  - Forgotten trial: a £1 trial charge, then full price. `generate.py` now makes July a £1 trial for Loom, Grammarly and Typeform (`after_trial` in expected.json), so it's still 265 rows.
  - `recurring.skip_trials` ignores charges of £1 or less next to full-price ones.
- UI: `/audit` (cards, needs-attention list, top-10 bars, filter chips, flag chips, toggle, utilities, overlap panel). "Draft cancellation" and "Draft data-deletion request" are disabled ("soon") until Phase 5. Dashboard: money-out risk line, the same cards, recent invoice checks.
- Verified: 76 pytest tests; Playwright end-to-end, 22 checks (script kept out of the repo; it ran from `deck/` for its playwright); `make demo` and `make demo-offline` smoke-tested.
- **HaveIBeenPwned (stretch, done):** `BREACH_SOURCE=hibp` adds verified breaches from the last 2 years to the local list. It falls back to the local list, with a logged reason, on any failure. Off by default: live it also flags Vimeo (real breach, 2026-04-28), so the demo would show 3 breached instead of 2. haveibeenpwned.com was added to the user's Default environment allowlist on 2026-12-29 for this test.
- **Live AI check:** `make check-llm` (`backend/app/check_ai.py`) runs the ping, invoice extraction, the merchant-name batch and the overlap suggestion for real, prints `live AI` or `FALLBACK` per step, and exits 1 if any step fell back. It can't pass in a cloud session: a Claude API key can't be saved as a network secret for api.anthropic.com. **The user must run it on their own machine** with `ANTHROPIC_API_KEY` in `.env` (or `ant auth login`).

## Next (ask the user before starting each)
1. The user records the demo video and submits. Help with anything that breaks during their run-through.
2. **Ask first, don't just do:** pre-caching LLM responses, deploying a live link, cutting the deck below 12 slides, any new feature (e.g. UTF-16 CSV support, see Phase 6).
3. Keep `README.md` and `docs/PROJECT_DESCRIPTION.md` in step with any change (word and character counts are at the top of each version), and `docs/QA_PREP.md`'s script in step with the speaker notes in `deck/build.js`.

## Redesign: "Ledger" (done, 2026-12-29)
- **Direction:** the user picked A · Ledger from three Invoice Check prototypes (`docs/redesign/directions/`). `DESIGN.md` is the locked system and wins over any design tool; `PRODUCT.md` is the product brief Impeccable reads. Research notes: `docs/redesign/RESEARCH.md`; before screenshots: `docs/redesign/before/`.
- **System:** paper #F4F1EA, ink #1C1B19, colour only for risk (risk/caution/safe, always with icon + word); Source Serif 4 headings, IBM Plex Sans UI, IBM Plex Mono figures. Tokens in `app/globals.css` map shadcn's names (primary, border, ring…) onto the palette, so `components/ui/*` stay stock apart from small restyles.
- **New pieces:** `components/Risk.tsx` (CHECKS, VERDICT, SEVERITY, VerdictTag, Tag), `Page.tsx` (PageHeader, Figures, ErrorNote, PageSkeleton), `Segmented.tsx`, `TopNav.tsx`, `AppShell.tsx` (skips the shell on `/welcome`), `lib/useRestoreFocus.ts`, `lib/categories.ts`, `components/FadeContent.tsx` (React Bits, one lint fix). Removed: `Sidebar`, `AuditCards`, `CategoryBadge`, the prototype files (they live in git history at a3ec80f).
- **Behaviour added (frontend only):** Invoice Check collapses its inputs into "Check another invoice" once a verdict shows; `/invoices?open=<id>` opens an invoice (the Dashboard's "Open this invoice" uses it); Payees search; upload result shown inline under the drop zone (still `role=status`); draft modal is a Radix Dialog with the checklist first; focus returns to the opener when the dialog/drawer closes.
- **Reviewed with** plan-design-review, design-taste-frontend, hallmark audit, unslop, 21st check, impeccable detect; dismissed findings (cream palette, uppercase column heads, serif) are DESIGN.md decisions. Lighthouse accessibility 100 on every route, desktop and mobile; keyboard and reduced motion checked; no console errors.
- **Selectors changed:** deck capture clicks the payee name button (`getByRole("button", { name: "Notion" })`), not `td:text-is('Notion')`. Still valid: `[aria-label=Verdict]`, `text=Check invoice`, `button:text-is('Verify with supplier')`, dialog "Checklist", `text=Merged from`, `text=Needs attention`, `text=Drafted actions`, `footer button:text-is('Reset demo')`, `[role=status]`.

## Phase 6: polish and demo (done, 2026-12-29)
- **Reset demo:** a faint link at the bottom right of every page (`components/Footer.tsx`, asks first) calls `POST /api/demo/reset?load=false`: empty DB, like `make demo`, then opens Upload. The footer also has the privacy note.
- **Edge cases** (`tests/test_edge_cases.py`, 8 tests, 107 total): a header-only CSV (or one where every row is unreadable) is now a 400 "it has no transactions (line N: reason)" (it used to import 0 rows); a spreadsheet, PDF or image is "that file isn't a CSV" (`csv_parser._BINARY_PREFIXES` + NUL check). Already fine and now tested: the same statement twice, an invoice with no supplier and no email, 5,000 rows (~0.7 s), reset clearing invoices and drafts.
- **Known, left open:** a UTF-16 CSV holds NUL bytes, so it gets "isn't a CSV". It was rejected before too (column error); supporting it is a feature.
- **UX:** shared `EmptyState` ("Upload a statement to get started" + button) on Dashboard, Payees and Spend Audit; verdict icons ✓ / ! / ✕ (`VERDICT_ICON` in `lib/api.ts`) on the banner, dashboard and history; `api()` turns a network failure into "Can't reach the PayeeGuard server at …"; shield logo (`components/Logo.tsx`) and `app/icon.svg` favicon (Next's default `favicon.ico` removed); Dashboard "Drafted actions" list from `GET /api/actions`.
- **Mobile (390 px):** the sidebar becomes a top bar with a scrolling link row below `md`; tables scroll inside their box; the invoice page, payee drawer, toast and draft modal fit. Checked: `scrollWidth` = 390 on every page, drawer and modal.
- **Demo runs:** a Playwright script (scratchpad, not in the repo) drove the whole DEMO_RECORDING.md shot list (Reset demo → upload → dashboard numbers → GDPR draft → Acme payee → legit → fraud → Verify, fraud domain blocked → dashboard) 3 times in a row against `make demo-offline` and 3 against `make demo`: all checks passed, ~6 s a run, no console errors or failed requests. `make demo` had no key here, so every AI call fell back with a logged reason.
- **Pitch:** `docs/QA_PREP.md`: the 5:00 script (the deck's speaker notes word for word) and answers to the likely judge questions. Every claim was checked against the code (e.g. a verified supplier stops the new-payee flag, but wording flags can still fire).
- **Deck:** test count 99 → 107 on slide 8, progress slide updated; new `app-dashboard` shot (last in `SHOTS`; it rebuilds its own data through the API) used in the README only, because slide 10 is full and another slide would re-cut the timings.

## Phase 5: drafted actions (done, 2026-12-29)
- `backend/app/actions/email_drafter.py`: `verify_supplier`, `cancel_subscription`, `gdpr_delete`. Plain-Python templates (no Jinja) filled from the DB. `POST /api/actions/draft` `{type, invoice_id | payee_id}` returns `to`, `to_note`, `blocked_domains`, `subject`, `body`, `checklist`, `notes`, `source`, and stores a `DraftAction`. `GET /api/actions` lists them.
- **Recipient:** `verify_supplier` emails only the supplier contact from the business's own records: `payee_builder.supplier_record(payee)` looks up `suppliers.json` by the payee's known bank account. No record → `to` is null and the note says to find the contact independently. The invoice's sender domain is in `blocked_domains` unless it's a known domain; the modal blocks Open/Copy if the To field contains it. The AI never sets `to`.
- **AI rewording + fact check** (`fact_check`): the AI version is used only if the body keeps every fact (invoice number, amount, names...) and the draft adds no number (any digit run), email address, link/domain, and keeps every `{{placeholder}}`. Otherwise the template is used and the reason logged. `make check-llm` now has a 5th step for it.
- Checklist step 3 names **Report Fraud** (reportfraud.police.uk, 0300 123 2040; Police Scotland 101): it replaced Action Fraud on 4 Dec 2025 (GOV.UK). The GDPR draft cites UK GDPR Art. 17 and a one-month reply, with a "not legal advice" note.
- Frontend: `components/DraftModal.tsx` (editable To/Subject/Body, placeholder chips, Open in email app = `mailto:`, Copy, checklist with ticks). Wired to Invoice Check ("Verify with supplier", non-safe verdicts) and `/audit` rows ("Draft cancellation" for likely-unused or price rise; "Draft data-deletion request" for breached or marked "Not used"). It asks once per request: React dev mode runs effects twice and every draft is stored.
- Deck: new slide 7 "Drafted actions" with the real screenshot (`app-actions-verify`, last in `SHOTS` because it makes the viewport taller); 12 slides now, timings re-cut to 5:00; slide mapping updated in `deck/README.md`.
- Verified: 99 pytest tests; Playwright end-to-end, 16 checks (script kept out of the repo, in the session scratchpad); AI-enabled-but-no-key run falls back with a logged reason. Not verified: a real mail client opening the `mailto:` link, and live AI wording (needs `make check-llm` on the user's machine).

## Project description (done, 2026-12-29)
- `README.md` is the project description evaluators read from the GitHub link: problem, the two features on one payee ledger with the real screenshots from `deck/assets/`, the demo numbers table (from `expected.json`), how it works, quick start, tech stack, Status (Phases 0–4 done, 5 next) and honest limits. The architecture sketch is captioned as a concept, since its "Drafted emails" box isn't built.
- `docs/PROJECT_DESCRIPTION.md`: plain-text tagline (152 chars), short (~150 words) and long (~500 words) versions for the submission form, with word and character counts. The user had no form field names to hand and chose the 150 + 500 word versions; if they send the real limits, trim to fit.
- The BEC figure links to the IC3 PDF (`ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf`; the URL was confirmed by web search, the host is blocked from the sandbox).
- The deck was not rebuilt: its wording and numbers already matched.

## Environment gotchas (learned the hard way)
- Python venv: `backend/.venv` (created with `uv`; the Makefile uses `python3 -m venv`). Run tests with `make test`.
- Next.js 16 is not the version in your training data: read `frontend/AGENTS.md` and `frontend/node_modules/next/dist/docs/` first. `LayoutProps<"/">` is a global type.
- Don't run `make -n dev` or test `make dev` with `pkill`: the `kill 0` trap kills your own shell. To check the servers, start uvicorn and next directly, or use `deck/capture.mjs`'s approach (detached spawn, kill the process group).
- Playwright: `deck/` has its own `playwright` + `pptxgenjs`; if launch fails, use `executablePath: "/opt/pw-browsers/chromium"` (already handled).
- Sketch pages must load via `file://` (written to `deck/sketches/_page.html`), not `setContent`, or fonts and rough.js won't load.
- Deck QA: LibreOffice render via the pptx skill's `scripts/office/soffice.py`, then `pdftoppm`. `deck/apply_theme.js` is a copy from the pptx skill, so the build works without it.
- No Anthropic API key in this sandbox: the live AI path (`make check-llm`) has **never been run**, including the merchant-normalisation batch call (tested with a mock only). Everything was verified in fallback mode.
- `deck/capture.mjs` loads demo data with `POST /api/demo/reset` in the `payee-notion` shot's `prepare`; later shots reuse that data, so keep it first among data-dependent shots.
- GitHub: only `gh api` (REST) works; PRs via `gh api repos/.../pulls`.
- graphify is not preinstalled in cloud sessions: `make graph` runs it through `uvx` (pinned `graphifyy==0.9.137`; PyPI is reachable). Use only `graphify update` (code graph, local). `graphify extract` and the `/graphify` skill's semantic mode send files to an AI service and need a key: don't use them without asking the user. `.graphifyignore` keeps generated files (PDFs, images, pptx, `.next`) out.
- Phase 3 added columns to `Invoice` (`email_subject`, `email_text`, `extraction_source`). `create_all` doesn't alter existing tables, so delete an old `backend/payeeguard.db` (`make demo` does this) or call `/api/demo/reset`.
- This SQLModel version rejects naive datetimes: use `datetime.now(timezone.utc)` for timestamp defaults.
- To drive `make demo` from a script: `(setsid make demo > log 2>&1 < /dev/null &)`, then stop it with `kill -TERM -<pgid of make demo>` (find it with `ps -eo pid,pgid,cmd`). Never `pkill -f <pattern>` from a shell command: the pattern matches that shell's own command line and kills it.
- Playwright's `innerText()` applies CSS `uppercase`: match section headings case-insensitively.
- Next 16 allows **one `next dev` per folder**: stop your own `make demo` before `make deck` (its capture starts a second dev server on 3010 and times out otherwise).
- The shadcn registry and reactbits.dev are reachable now: `npx shadcn@latest add @shadcn/<item>` works from `frontend/` (it may add a `cn` npm package; the project uses `lib/utils.ts` instead).
- In `make demo` here the health check says AI "enabled", but with no key every AI call falls back, so it behaves like offline mode.

## Open items to raise with the user
- Confirm the P/A/M packs of the GPAM stack.
- Slide 8 (operating costs) means **running costs** of the product: the user confirmed this. Its AI costs are upper estimates from Anthropic's published prices ($4 / $20 per MTok for Claude Opus 5.6); the user may send measured figures later: swap them into the `rows` table in `deck/build.js`.
- Settled, no need to raise again: the **$2.77B** FBI IC3 2024 figure was confirmed via secondary sources (Abnormal Security, Fox Business); ic3.gov is blocked from the sandbox.
- Run `make check-llm` on their machine once to prove the live AI path: every line should say `live AI` (the script now covers every AI step).
- Phase 0 leftovers: fresh-clone timing on a second machine; `docker-compose` (optional, not done).
