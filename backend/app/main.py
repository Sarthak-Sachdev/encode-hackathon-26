from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.db import init_db, reset_db
from app.llm.client import complete_json, llm_enabled


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="PayeeGuard API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "llm": "enabled" if llm_enabled() else "disabled"}


class _Ping(BaseModel):
    reply: str


@app.get("/api/health/llm")
def health_llm() -> dict:
    """One small LLM round trip, to check the key and network before a demo."""
    result, source = complete_json(
        'Reply with JSON: {"reply": "pong"}',
        _Ping,
        fallback=lambda: _Ping(reply="pong (fallback)"),
        max_tokens=1000,
    )
    return {"reply": result.reply, "source": source}


@app.post("/api/demo/reset")
def demo_reset() -> dict:
    """Wipe the database. Phase 2 extends this to load the demo statement."""
    reset_db()
    return {"status": "reset"}
