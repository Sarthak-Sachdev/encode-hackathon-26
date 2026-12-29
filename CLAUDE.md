# CLAUDE.md — PayeeGuard

Hackathon MVP (Open Innovation track): catches **fraudulent invoices** (business email
compromise) and **unseen card billers** (forgotten subscriptions, breached vendors) for small
businesses, using one shared **payee ledger**. The full plan is in `planning/` — read
`planning/README.md` first, then the phase file you are working on.

**New session? Read `HANDOFF.md` first:** current state, the user's preferences, next steps and environment gotchas.

## How we work: the GPAM stack ("four horsemen of AI coding")

Every piece of work goes through four agent-skill packs, one per stage. If a pack is not
installed in the current session, follow the rules written below anyway: they are the
point, the slash commands are a convenience.

| | Pack | Stage | Use it for |
|---|---|---|---|
| **G** | **gstack** (Garry Tan) | Plan → Review → QA → Ship | Product thinking, plan reviews, code review, shipping |
| **P** | **pstack** (Lauren Tan / poteto) | Investigate & verify | Rigorous engineering: understand before changing, prove it works |
| **A** | **AStack**: Andrej Karpathy's coding guidelines | Write code | How code gets written: simple, surgical, goal-driven |
| **M** | **mstack**: Matt Pocock's skills | Spec & test | Grill the idea, write the PRD/plan, test-driven development |

### G: gstack (installed in this environment)
- New feature or scope question → `/office-hours` or `/plan-ceo-review` (is this the right thing?).
- Before coding a phase → `/autoplan` or `/plan-eng-review` (architecture, data flow, edge cases, tests).
- Before every commit or PR → `/review` on the diff.
- Shipping → `/gstack-ship`. Destructive commands → `/careful`. Keep edits in one area → `/freeze`.

### P: pstack principles
- **Investigate before you edit.** Read the code and the phase doc; reproduce a bug before fixing it.
- **Evidence over assertion.** Never say "done" or "fixed" without running the test, the endpoint or the UI and quoting the result.
- **Root cause, not symptoms.** No retry-until-green, no swallowing errors silently (fallbacks must log why).
- **Review your own diff** as a skeptical reviewer would before handing it over.

### A: Karpathy guidelines
- **Think before coding.** State assumptions; if the request is ambiguous, ask instead of guessing.
- **Simplicity first.** The smallest code that solves the problem. No speculative abstractions, no unused config.
- **Surgical changes.** Touch only what the task needs. Don't reformat or "improve" unrelated code.
- **Goal-driven execution.** Turn each task into a checkable goal (a test, an acceptance criterion from the phase doc) and loop until it passes.

### M: Matt Pocock's skills
- **Grill the plan** before building: ask the hard questions about the phase until the plan has no gaps.
- **PRD → plan → tasks:** each phase doc in `planning/` is the PRD; turn it into small vertical slices.
- **TDD:** write the failing test from the phase's acceptance criteria / `sample-data/expected.json` first, then make it pass.

### The loop for each phase
1. **Plan:** read the phase doc → grill it (M) → `/plan-eng-review` (G).
2. **Build:** failing test first (M) → simplest surgical code (A) → run it and show evidence (P).
3. **Review:** `/review` (G) + self-review against the phase's acceptance criteria (P).
4. **Ship:** tick the boxes in the phase doc, update the evaluator deck (below), `make graph`,
   check the GitHub tree is in sync (branch pushed, no stray or secret files, PR state), commit, push.

## Website design tools: default to Impeccable

Several design skills are installed and they give conflicting advice. **Use one per task.** Unless the
user names another, use **Impeccable** (`/impeccable init` once, then `/impeccable critique`, `audit`,
`polish`). Do not auto-load or mix in the others.

| Only when the user asks for it | Invoke |
|---|---|
| Frontend Design | `/frontend-design:frontend-design` |
| Hallmark | `/hallmark` |
| UI UX Pro Max | `/ui-ux-pro-max:ui-ux-pro-max` |
| gstack design | `/design-consultation`, `/plan-design-review`, `/design-shotgun`, `/design-html` |
| Taste Skill | `/design-taste-frontend` |
| Unslop | `/unslop` |

- Helpers, fine alongside any of them: shadcn MCP and 21st MCP (`.mcp.json`), Chrome DevTools MCP,
  `/prototype` (throwaway experiments only).
- `frontend/` is Tailwind v4 without shadcn components so far. `frontend/components.json` only configures
  the registries (`@shadcn`, `@react-bits`); adding a component also needs `lib/utils.ts`.
- Plugins are declared in `.claude/settings.json`. Hallmark, Taste, prototype and Chrome DevTools are
  per-machine installs: see `docs/DESIGN_TOOLS.md`.
- The demo video is recorded from this UI: after any visual change run `make demo` and `make demo-offline`,
  and recapture the deck screenshots.

## Navigating the code: the graphify graph (use it first)

`graphify-out/` holds a code graph of the repo, built locally from the source with no AI calls
(`graphify-out/GRAPH_REPORT.md` = overview and hubs; `graph.json` = every symbol, call, import and test).
Use it **before** grepping or reading whole files, to save tokens:

```bash
G="uvx --from graphifyy==0.9.137 graphify"
$G def check_invoice                     # where it is defined (file:line)
$G callers decide                        # who calls it
$G tests is_lookalike                    # which tests exercise it
$G outline backend/app/invoice/service.py
$G query "how is an invoice verdict decided" --budget 800
```

Then read only the lines it points to. **Refresh it at the end of every phase:** commit your work
first, then `make graph` and commit `graphify-out/` as its own commit. Its "Built from commit" line then
names the commit before it. It's fresh if `git diff --quiet <that-sha> HEAD -- . ':!graphify-out'`
succeeds; if not, run `make graph` (3 s).

## Repo layout

```
planning/      phase-by-phase MVP plan (the source of truth for scope)
backend/       FastAPI + SQLModel (SQLite) + Claude API         → app/main.py
frontend/      Next.js 16 (App Router) + TypeScript + Tailwind    → app/
sample-data/   generate.py → fictional statement CSV, invoice PDFs, emails, expected.json
docs/          DEMO_RECORDING.md: how to record the final demo video
deck/          evaluator pitch deck (PayeeGuard.pptx), rebuilt every phase
```

## Commands

```bash
make setup         # venv + pip install + npm install + .env
make dev           # backend :8000 and frontend :3000
make test          # backend pytest + frontend lint
make data          # regenerate sample-data/ (deterministic)
make demo          # clean DB, then run the app (for recording)
make demo-offline  # same with LLM_DISABLED=1
make check-llm     # one live AI call to check credentials
make deck          # rebuild deck/PayeeGuard.pptx: screenshots + sketches + slides
make graph         # rebuild the graphify code graph (local, no AI calls)
```

## Rules for this codebase

- **The LLM extracts and drafts; rules decide.** Risk verdicts come from deterministic, explainable rules in `backend/app/invoice/`, never from the model.
- **Every AI call has a fallback.** Use `app/llm/client.py` (`complete_json` / `complete_text`), always passing a non-AI fallback. The app must run end to end with `LLM_DISABLED=1`.
- **Mask PII before any AI call:** account numbers → last 4 digits.
- **Claude API:** official `anthropic` Python SDK, model from `settings.llm_model` (default `claude-opus-5-6`); structured output via `messages.parse(output_format=PydanticModel)`; check `stop_reason` before using output.
- **Next.js 16 differs from older versions.** Read `frontend/AGENTS.md` and the guide in `frontend/node_modules/next/dist/docs/` before writing frontend code.
- **Demo data is fictional and deterministic.** Change it only in `sample-data/generate.py`, rerun `make data`, and keep `expected.json` and the tests in step. Never put real people, real account numbers, or false claims about real companies in it.
- **Protect the demo.** Anything that could break the recorded demo (see `docs/DEMO_RECORDING.md`) must be tested with both `make demo` and `make demo-offline`.
- Secrets live in `.env` only, never committed.

## The evaluator deck (update every phase)

The developer is a **solo team**; the deck in `deck/` is what the hackathon evaluators see.
At the end of every phase (see `deck/README.md`):
- update `deck/status.json`, add the phase's new screens to `deck/capture.mjs`;
- replace concept sketches with **real screenshots** as soon as the feature works; keep an
  Excalidraw-style sketch (`deck/sketches/sketches.js`) only for what can't be shown yet, captioned as a concept;
- `make deck`, visually check every slide, commit `deck/PayeeGuard.pptx`.
- Every number on a slide must come from the real demo data or a cited source.
