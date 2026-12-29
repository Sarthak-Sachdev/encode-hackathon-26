# Phase 0 — Setup

**Goal:** Everyone can run the frontend and backend locally, and the skeleton talks end to end.
**Estimate:** ~2 hours · **Depends on:** nothing · **Runs in parallel with:** Phase 1

## Tasks

### Repo & conventions
- [ ] Create the folder layout from [01-architecture.md](01-architecture.md#repo-layout-target)
- [ ] Root `README.md` with one-command run instructions
- [ ] `.gitignore` (node_modules, .venv, `*.db`, `.env`)
- [ ] `.env.example` with `LLM_API_KEY=`, `LLM_MODEL=`, `DATABASE_URL=sqlite:///./payeeguard.db`
- [ ] Agree on a branch strategy (feature branches + short-lived PRs, or trunk with frequent pulls)

### Backend
- [ ] `backend/` with FastAPI, `requirements.txt` (fastapi, uvicorn, sqlmodel, pandas, pdfplumber, rapidfuzz, pydantic, python-multipart, an LLM SDK)
- [ ] `GET /api/health` → `{status: "ok"}`
- [ ] SQLite connection + empty models from the data model
- [ ] CORS enabled for the frontend origin
- [ ] `llm/client.py`: thin wrapper exposing `complete_json(prompt, schema)` and `complete_text(prompt)`, with timeout and a `LLM_DISABLED=1` flag that forces fallbacks

### Frontend
- [ ] `frontend/` with Next.js + TypeScript + Tailwind + shadcn/ui
- [ ] App shell: sidebar nav → **Dashboard · Payees · Spend Audit · Invoice Check**
- [ ] `lib/api.ts` fetch wrapper pointing at `NEXT_PUBLIC_API_URL`
- [ ] Dashboard page calls `/api/health` and shows status

### Dev experience
- [ ] Single run script (`make dev` or `npm run dev` at the root using `concurrently`)
- [ ] Optional: `docker-compose.yml` for both services

## Deliverables
- Running skeleton: frontend at `localhost:3000`, backend at `localhost:8000/docs`
- LLM wrapper that returns a hello-world JSON response

## Acceptance criteria
- [ ] A fresh clone can run in under 5 minutes following the README
- [ ] Frontend shows "Backend: OK"
- [ ] One test LLM call succeeds, and `LLM_DISABLED=1` makes it return a fallback instead of crashing

## Risks
- **API key sharing:** use `.env` only and never commit keys.
- **Version drift:** pin Node and Python versions in the README.
