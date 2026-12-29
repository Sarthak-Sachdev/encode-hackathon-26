# Session handoff: PayeeGuard

_Last updated: 2026-12-29, after Phases 0–1 and the first evaluator deck._

## Start here
1. Read `CLAUDE.md` (workflow rules and the GPAM stack) and `planning/README.md`.
2. Work on branch **`claude/vibrant-keller-wxlvp1`**. It is pushed, and its PR is open:
   https://github.com/Sarthak-Sachdev/encode-hackathon-26/pull/2 (base `main`). Keep pushing to this branch; the PR updates itself.
3. Next task: **Phase 2, the payee ledger** (`planning/phase-2-payee-ledger.md`).

## About the user
- **Solo team**, building for the Encode hackathon (Open Innovation track). Usually **away from their computer**, following in the Claude app, so send deliverables as files (`SendUserFile`, status `proactive`).
- They will **record the final demo video themselves on their own computer**: keep `docs/DEMO_RECORDING.md` accurate, and make sure `make setup && make demo` works from a fresh clone.
- They want the **evaluator deck updated at the end of every phase**, using real screenshots where the feature works and Excalidraw-style sketches, captioned as concepts, where it doesn't (`deck/README.md`). Send them the new `.pptx` each time.
- They asked for the **GPAM stack** in CLAUDE.md. Only **gstack** is confirmed: its skills are installed here. P = pstack (Lauren Tan), A = Karpathy guidelines and M = Matt Pocock's skills are my interpretation, from GitHub search; the source guide (gennaroautomates.com) was blocked. **Ask the user to confirm P/A/M** if they haven't.

## What exists (all tested)
| Area | State |
|---|---|
| `planning/` | Phases 0–7 with tasks, acceptance criteria, risks. Phase 0 and 1 boxes ticked (a few honest leftovers unticked). |
| `backend/` | FastAPI + SQLModel. Tables for every model in `planning/01-architecture.md`. `app/llm/client.py`: `complete_json` / `complete_text` with mandatory fallback; `LLM_DISABLED=1` forces fallbacks. Endpoints: `/api/health`, `/api/health/llm`, `/api/demo/reset` (only wipes the DB so far). 7 pytest tests pass. |
| `frontend/` | Next.js 16 + Tailwind (no shadcn: its registry is blocked here). Sidebar shell; Dashboard shows backend/AI status; Payees / Spend Audit / Invoice Check are placeholders (`components/ComingSoon.tsx`). `devIndicators: false` hides the dev badge. |
| `sample-data/` | `generate.py` (seed 42, byte-identical reruns) → fictional Northwind Studio statement (257 txns, Jul–Dec 2026), 6 invoice PDFs + `.eml`, `suppliers.json`, `expected.json` (ground truth), `backend/app/data/breaches.json` (fictional). |
| `deck/` | `make deck` = `capture.mjs` (Playwright screenshots on ports 8010/3010, offline mode, throwaway DB) → `sketches/render.mjs` (rough.js + Caveat) → `build.js` (pptxgenjs, 12 slides, speaker notes). `status.json` drives the progress slide. |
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

## Phase 2 plan (next)
Per `planning/phase-2-payee-ledger.md`, test-first against `expected.json`:
1. `ingest/csv_parser.py` + `pii_mask.py` → `POST /api/statements` (dedupe on date+amount+description).
2. `ledger/normaliser.py`: rule clean-up → rapidfuzz grouping → one batched LLM call (cached in `MerchantCache`) with a fallback. Must keep **AWS ≠ Amazon Marketplace** and merge the 3 Notion variants.
3. `ledger/payee_builder.py` (known bank accounts from transfers; seed `known_domains` from `suppliers.json`) and `ledger/recurring.py`.
4. `GET /api/payees`, `/api/payees/{id}`; make `/api/demo/reset` load the demo statement.
5. Frontend: statement upload + Payees table + detail drawer.
6. Ship: tick the phase doc, set Phase 2 `done` / Phase 3 `next` in `deck/status.json`, add the Payees screen to `capture.mjs` (it needs a `prepare` step that uploads the CSV or calls `/api/demo/reset`), `make deck`, check the slides, commit, push, send the deck.

## Environment gotchas (learned the hard way)
- Python venv: `backend/.venv` (created with `uv`; the Makefile uses `python3 -m venv`). Run tests with `make test`.
- Next.js 16 is not the version in your training data: read `frontend/AGENTS.md` and `frontend/node_modules/next/dist/docs/` first. `LayoutProps<"/">` is a global type.
- Don't run `make -n dev` or test `make dev` with `pkill`: the `kill 0` trap kills your own shell. To check the servers, start uvicorn and next directly, or use `deck/capture.mjs`'s approach (detached spawn, kill the process group).
- Playwright: `deck/` has its own `playwright` + `pptxgenjs`; if launch fails, use `executablePath: "/opt/pw-browsers/chromium"` (already handled).
- Sketch pages must load via `file://` (written to `deck/sketches/_page.html`), not `setContent`, or fonts and rough.js won't load.
- Deck QA: LibreOffice render via the pptx skill's `scripts/office/soffice.py`, then `pdftoppm`. `deck/apply_theme.js` is a copy from the pptx skill, so the build works without it.
- No Anthropic API key in this sandbox: the live AI path (`make check-llm`) has **never been run**. Everything was verified in fallback mode.
- GitHub: only `gh api` (REST) works; PRs via `gh api repos/.../pulls`.

## Open items to raise with the user
- Confirm the P/A/M packs of the GPAM stack.
- Verify the **$2.77B** FBI IC3 2024 business-email-compromise figure on slide 2: it came from memory, and the source couldn't be fetched.
- Run `make check-llm` on their machine once to prove the live AI path.
- Phase 0 leftovers: fresh-clone timing on a second machine; `docker-compose` (optional, not done).
