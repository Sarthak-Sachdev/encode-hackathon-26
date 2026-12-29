# PayeeGuard: one-command workflows. Works on macOS, Linux and WSL.
# Windows without WSL: see docs/DEMO_RECORDING.md ("Windows").

PY       ?= python3
VENV     := backend/.venv
VPY      := $(VENV)/bin/python
BACKEND_PORT  ?= 8000
FRONTEND_PORT ?= 3000

.PHONY: help setup data dev backend frontend test lint demo demo-offline check-llm deck graph clean

help:
	@echo "make setup        install backend + frontend dependencies, create .env"
	@echo "make data         regenerate the fictional demo data in sample-data/"
	@echo "make dev          run backend (:$(BACKEND_PORT)) and frontend (:$(FRONTEND_PORT)) together"
	@echo "make test         run backend tests and frontend lint"
	@echo "make demo         reset the database to a clean demo state, then run the app"
	@echo "make demo-offline same as demo, with every AI step on its non-AI fallback"
	@echo "make check-llm    one live AI round trip, to check your key before recording"
	@echo "make deck         rebuild deck/PayeeGuard.pptx (fresh screenshots + sketches)"

setup:
	@test -f .env || cp .env.example .env
	$(PY) -m venv $(VENV)
	$(VPY) -m pip install -q --upgrade pip
	$(VPY) -m pip install -q -r backend/requirements.txt -r sample-data/requirements.txt
	cd frontend && npm install
	@echo "Setup done. Next: add your key to .env (or run 'ant auth login'), then 'make dev'."

data:
	$(VPY) sample-data/generate.py

backend:
	cd backend && .venv/bin/uvicorn app.main:app --reload --port $(BACKEND_PORT)

frontend:
	cd frontend && npm run dev -- --port $(FRONTEND_PORT)

# Runs both servers; Ctrl+C stops both.
dev:
	@trap 'trap - INT TERM EXIT; kill 0' INT TERM EXIT; \
	$(MAKE) --no-print-directory backend & \
	$(MAKE) --no-print-directory frontend & \
	wait

test:
	cd backend && .venv/bin/python -m pytest -q
	cd frontend && npm run lint

demo:
	rm -f backend/payeeguard.db
	@echo "Database reset. Open http://localhost:$(FRONTEND_PORT) once both servers are up."
	$(MAKE) --no-print-directory dev

demo-offline:
	LLM_DISABLED=1 $(MAKE) --no-print-directory demo

check-llm:
	cd backend && .venv/bin/python -c "from fastapi.testclient import TestClient; from app.main import app; print(TestClient(app).get('/api/health/llm').json())"

# Evaluator deck: real screenshots of the app + Excalidraw-style sketches -> deck/PayeeGuard.pptx
graph: ## Rebuild the code graph in graphify-out/ (local, no AI calls; run after every phase)
	uvx --from graphifyy==0.9.137 graphify update .

deck:
	cd deck && npm install --silent
	cd deck && node capture.mjs
	cd deck && node sketches/render.mjs
	cd deck && node build.js

clean:
	rm -f backend/payeeguard.db backend/test.db
