from collections import Counter
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import func
from sqlmodel import Session, select

from app.config import REPO_ROOT, settings
from app.db import engine, get_session, init_db, reset_db
from app.ingest.csv_parser import StatementFormatError
from app.ingest.statement import ingest_statement
from app.llm.client import complete_json, llm_enabled
from app.models import Payee, Transaction

DEMO_STATEMENT = REPO_ROOT / "sample-data" / "statements" / "northwind_2026H2.csv"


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


@app.post("/api/statements")
async def upload_statement(file: UploadFile, session: Session = Depends(get_session)) -> dict:
    data = await file.read()
    if not data.strip():
        raise HTTPException(400, "The file is empty.")
    try:
        return ingest_statement(data, file.filename or "statement.csv", session)
    except (StatementFormatError, UnicodeDecodeError) as exc:
        raise HTTPException(400, f"Not a statement CSV we can read: {exc}") from exc


@app.get("/api/payees")
def list_payees(
    category: str | None = None, recurring: bool | None = None, session: Session = Depends(get_session)
) -> list[dict]:
    query = select(Payee)
    if category:
        query = query.where(Payee.category == category)
    if recurring is not None:
        query = query.where(Payee.is_recurring == recurring)
    totals = dict(
        session.exec(select(Transaction.payee_id, func.sum(Transaction.amount)).group_by(Transaction.payee_id)).all()
    )
    rows = [{**p.model_dump(), "total_amount": round(totals.get(p.id, 0.0), 2)} for p in session.exec(query)]
    return sorted(rows, key=lambda r: -r["total_amount"])


@app.get("/api/payees/{payee_id}")
def get_payee(payee_id: int, session: Session = Depends(get_session)) -> dict:
    payee = session.get(Payee, payee_id)
    if payee is None:
        raise HTTPException(404, "No such payee.")
    txns = session.exec(
        select(Transaction).where(Transaction.payee_id == payee_id).order_by(Transaction.date.desc())
    ).all()
    raw = Counter(t.raw_description for t in txns)
    return {
        **payee.model_dump(),
        "total_amount": round(sum(t.amount for t in txns), 2),
        "transactions": [t.model_dump() for t in txns],
        # The descriptions that were merged into this payee: shows off the normalisation.
        "raw_descriptions": [{"raw_description": d, "count": n} for d, n in raw.most_common()],
    }


@app.post("/api/demo/reset")
def demo_reset(load: bool = True) -> dict:
    """Wipe the database and (unless load=false) load the demo statement."""
    reset_db()
    if not load:
        return {"status": "reset"}
    with Session(engine) as session:
        summary = ingest_statement(DEMO_STATEMENT.read_bytes(), DEMO_STATEMENT.name, session)
    return {"status": "reset", "ingest": summary}
