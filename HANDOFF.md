# Session handoff: PayeeGuard

_Last updated: 2026-12-29, after Phase 3 (Invoice Check) and its deck update._

## Start here
1. Read `CLAUDE.md` (workflow rules and the GPAM stack) and `planning/README.md`.
2. Work on branch **`claude/vibrant-keller-wxlvp1`**. PRs #2 (Phases 0–1) and #3 (deck, handoff, Phase 2) are merged; PR #4 (Phase 3) is open:
   https://github.com/Sarthak-Sachdev/encode-hackathon-26/pull/4. Before pushing, check the PR's state: if it was merged, rebase the branch on `main` and open a new PR.
3. Next task: **Phase 4, Spend Audit** (`planning/phase-4-spend-audit.md`). Phases 2 and 3 are done.

## Deadline
Evaluation: **30 Dec 2026, 10:00 PM**, 5 min pitch + 3 min Q&A. Mandatory submissions: GitHub link, demo video, project description, PPT. Rules and slide mapping: `deck/README.md`. The user wants each stage perfect before moving to the next.

## About the user
- **Solo team**, building for the Encode hackathon (Open Innovation track). Usually **away from their computer**, following in the Claude app, so send deliverables as files (`SendUserFile`, status `proactive`).
- They will **record the final demo video themselves on their own computer**: keep `docs/DEMO_RECORDING.md` accurate, and make sure `make setup && make demo` works from a fresh clone.
- They want the **evaluator deck updated at the end of every phase**, using real screenshots where the feature works and Excalidraw-style sketches, captioned as concepts, where it doesn't (`deck/README.md`). Send them the new `.pptx` each time.
- They asked for the **GPAM stack** in CLAUDE.md. Only **gstack** is confirmed: its skills are installed here. P = pstack (Lauren Tan), A = Karpathy guidelines and M = Matt Pocock's skills are my interpretation, from GitHub search; the source guide (gennaroautomates.com) was blocked. **Ask the user to confirm P/A/M** if they haven't.

## What exists (all tested)
| Area | State |
|---|---|
| `planning/` | Phases 0–7 with tasks, acceptance criteria, risks. Phase 0 and 1 boxes ticked (a few honest leftovers unticked). |
| `backend/` | FastAPI + SQLModel. Tables for every model in `planning/01-architecture.md`. `app/llm/client.py`: `complete_json` / `complete_text` with mandatory fallback; `LLM_DISABLED=1` forces fallbacks. Endpoints: `/api/health`, `/api/health/llm`, `POST /api/statements`, `GET /api/payees` (`?category=&recurring=`), `GET /api/payees/{id}`, `POST /api/demo/reset` (wipes and loads the demo statement; `?load=false` only wipes), `POST /api/invoices` (PDF + optional `email_file` .eml or `email_text`), `GET /api/invoices`, `GET /api/invoices/{id}`, `POST /api/invoices/{id}/recheck` (corrected fields), `POST /api/invoices/{id}/verify`. 59 pytest tests pass. |
| Invoice Check (Phase 3) | `invoice/extractor.py` (pdfplumber text, email parsing, regex fields; AI extraction on masked text, regex fills gaps and supplies bank details) → `invoice/service.py` (supplier match: known domain, else name ratio ≥ 85) → `invoice/risk_rules.py` (8 pure rules over a `Context`) → `invoice/verdict.py`. All 6 demo invoices give the expected verdict and rule IDs. |
| Ledger (Phase 2) | `ingest/csv_parser.py` + `pii_mask.py` (accounts masked to last 4 on parse) → `ingest/statement.py` (dedupe on date+amount+description) → `ledger/payee_builder.py` rebuilds every payee from all transactions on each upload. Naming: `ledger/directory.py` (seed directory) → `merchant_cache` → clean-up + rapidfuzz → one batched AI call (`ledger/normaliser.py`). Transfers group by sort code + last 4; supplier names/domains from `sample-data/suppliers.json`. `ledger/recurring.py`: weekly/monthly/annual, CV < 20% (utilities exempt). |
| `frontend/` | Next.js 16 + Tailwind (no shadcn: its registry is blocked here). Sidebar shell; Dashboard shows backend/AI status; `/upload` (drag-and-drop + summary toast + "Load demo statement"); `/payees` (filters, table, detail drawer with merged raw descriptions). `/invoices` (drop the PDF and .eml together or paste the email, verdict banner, flags with Previously/This invoice evidence, editable fields + re-run, Mark as verified, history). Spend Audit is still a placeholder (`components/ComingSoon.tsx`). `devIndicators: false` hides the dev badge. |
| `sample-data/` | `generate.py` (seed 42, byte-identical reruns) → fictional Northwind Studio statement (265 txns, Jul–Dec 2026), 6 invoice PDFs + `.eml`, `suppliers.json`, `expected.json` (ground truth), `backend/app/data/breaches.json` (fictional). |
| `deck/` | `make deck` = `capture.mjs` (Playwright screenshots on ports 8010/3010, offline mode, throwaway DB) → `sketches/render.mjs` (rough.js + Caveat) → `build.js` (pptxgenjs, 11 slides mapped to the judges' 7 required topics, timed speaker notes for a 5-minute pitch; see `deck/README.md`). `status.json` drives the progress slide. |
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

## Phase 4 plan (next)
Per `planning/phase-4-spend-audit.md`, test-first against `expected.json["statement"]`: subscriptions = recurring payees with category `saas` (the ledger already gives exactly the 23), £754.77/month, price rises (Adobe, Slack), breaches from `backend/app/data/breaches.json`, likely unused + overlaps, £81.73/month savings. Swap the `spendAudit` sketch in `deck/build.js` for a real screenshot.

## Environment gotchas (learned the hard way)
- Python venv: `backend/.venv` (created with `uv`; the Makefile uses `python3 -m venv`). Run tests with `make test`.
- Next.js 16 is not the version in your training data: read `frontend/AGENTS.md` and `frontend/node_modules/next/dist/docs/` first. `LayoutProps<"/">` is a global type.
- Don't run `make -n dev` or test `make dev` with `pkill`: the `kill 0` trap kills your own shell. To check the servers, start uvicorn and next directly, or use `deck/capture.mjs`'s approach (detached spawn, kill the process group).
- Playwright: `deck/` has its own `playwright` + `pptxgenjs`; if launch fails, use `executablePath: "/opt/pw-browsers/chromium"` (already handled).
- Sketch pages must load via `file://` (written to `deck/sketches/_page.html`), not `setContent`, or fonts and rough.js won't load.
- Deck QA: LibreOffice render via the pptx skill's `scripts/office/soffice.py`, then `pdftoppm`. `deck/apply_theme.js` is a copy from the pptx skill, so the build works without it.
- No Anthropic API key in this sandbox: the live AI path (`make check-llm`) has **never been run**, including the merchant-normalisation batch call (tested with a mock only). Everything was verified in fallback mode.
- `deck/capture.mjs` loads demo data with `POST /api/demo/reset` in the `payees` shot's `prepare`; later shots reuse that data, so keep it first among data-dependent shots.
- GitHub: only `gh api` (REST) works; PRs via `gh api repos/.../pulls`.
- Phase 3 added columns to `Invoice` (`email_subject`, `email_text`, `extraction_source`). `create_all` doesn't alter existing tables, so delete an old `backend/payeeguard.db` (`make demo` does this) or call `/api/demo/reset`.
- This SQLModel version rejects naive datetimes: use `datetime.now(timezone.utc)` for timestamp defaults.

## Open items to raise with the user
- Confirm the P/A/M packs of the GPAM stack.
- The **$2.77B** FBI IC3 2024 figure is confirmed via secondary sources (Abnormal Security, Fox Business); ic3.gov itself is blocked from the sandbox.
- Slide 8's AI costs are upper estimates from Anthropic's published prices ($4 / $20 per MTok for Claude Opus 5.6); the user will replace them with measured usage at the end.
- Run `make check-llm` on their machine once to prove the live AI path.
- Phase 0 leftovers: fresh-clone timing on a second machine; `docker-compose` (optional, not done).
