# Phase 0 — Setup

**Goal:** Everyone can run the frontend and backend locally, and the skeleton talks end to end.
**Estimate:** ~2 hours · **Depends on:** nothing · **Runs in parallel with:** Phase 1

> **Status: done.** Implementation notes: shadcn/ui was skipped (its registry isn't reachable from the build environment); the UI uses plain Tailwind components. The root `Makefile` replaces a `concurrently` script. Health check for the AI: `GET /api/health/llm` / `make check-llm`.

## Tasks

### Repo & conventions
- [x] Create the folder layout from [01-architecture.md](01-architecture.md#repo-layout-target)
- [x] Root `README.md` with one-command run instructions
- [x] `.gitignore` (node_modules, .venv, `*.db`, `.env`)
- [x] `.env.example` with `LLM_API_KEY=`, `LLM_MODEL=`, `DATABASE_URL=sqlite:///./payeeguard.db`
- [ ] Agree on a branch strategy (feature branches + short-lived PRs, or trunk with frequent pulls)

### Backend
- [x] `backend/` with FastAPI, `requirements.txt` (fastapi, uvicorn, sqlmodel, pandas, pdfplumber, rapidfuzz, pydantic, python-multipart, an LLM SDK)
- [x] `GET /api/health` → `{status: "ok"}`
- [x] SQLite connection + empty models from the data model
- [x] CORS enabled for the frontend origin
- [x] `llm/client.py`: thin wrapper exposing `complete_json(prompt, schema)` and `complete_text(prompt)`, with timeout and a `LLM_DISABLED=1` flag that forces fallbacks

### Frontend
- [x] `frontend/` with Next.js + TypeScript + Tailwind (shadcn/ui skipped, see note)
- [x] App shell: sidebar nav → **Dashboard · Payees · Spend Audit · Invoice Check**
- [x] `lib/api.ts` fetch wrapper pointing at `NEXT_PUBLIC_API_URL`
- [x] Dashboard page calls `/api/health` and shows status

### Dev experience
- [x] Single run script (`make dev` or `npm run dev` at the root using `concurrently`)
- [ ] Optional: `docker-compose.yml` for both services (not done)

## Deliverables
- Running skeleton: frontend at `localhost:3000`, backend at `localhost:8000/docs`
- LLM wrapper that returns a hello-world JSON response

## Acceptance criteria
- [ ] A fresh clone can run in under 5 minutes following the README (verify on a teammate's laptop)
- [x] Frontend shows "Backend: OK"
- [ ] One test LLM call succeeds (needs a key: run `make check-llm`)
- [x] `LLM_DISABLED=1` makes it return a fallback instead of crashing (tested)

## Risks
- **API key sharing:** use `.env` only and never commit keys.
- **Version drift:** pin Node and Python versions in the README.
