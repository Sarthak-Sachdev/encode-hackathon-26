from collections import Counter
from contextlib import asynccontextmanager

from fastapi import Body, Depends, FastAPI, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from typing import Literal

from pydantic import BaseModel
from sqlalchemy import func
from sqlmodel import Session, select

from app.actions import email_drafter
from app.audit import subscriptions as spend
from app.audit.unused import overlap_suggestions
from app.config import REPO_ROOT, settings
from app.db import engine, get_session, init_db, reset_db
from app.ingest.csv_parser import StatementFormatError
from app.ingest.statement import ingest_statement
from app.llm.client import complete_json, llm_enabled
from app.invoice import service as invoices
from app.invoice.extractor import InvoiceReadError
from app.models import Invoice, Payee, RiskAssessment, Transaction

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


@app.post("/api/invoices")
async def check_invoice(
    invoice: UploadFile,
    email_text: str | None = Form(None),
    email_file: UploadFile | None = None,
    session: Session = Depends(get_session),
) -> dict:
    """Upload an invoice PDF, plus optionally the email it came with (pasted, or as a .eml file)."""
    raw_email = email_text
    if email_file is not None:
        raw_email = (await email_file.read()).decode("utf-8", errors="replace")
    try:
        return invoices.check_invoice(await invoice.read(), invoice.filename or "invoice.pdf", raw_email, session)
    except InvoiceReadError as exc:
        raise HTTPException(400, str(exc)) from exc


@app.get("/api/invoices")
def list_invoices(session: Session = Depends(get_session)) -> list[dict]:
    verdicts = {a.invoice_id: a for a in session.exec(select(RiskAssessment)).all()}
    rows = session.exec(select(Invoice).order_by(Invoice.uploaded_at.desc())).all()
    return [
        {"id": i.id, "file_name": i.file_name, "supplier_name": i.supplier_name, "invoice_number": i.invoice_number,
         "amount": i.amount, "uploaded_at": i.uploaded_at, "verified": i.verified,
         "verdict": verdicts[i.id].verdict if i.id in verdicts else None}
        for i in rows
    ]


def _invoice(invoice_id: int, session: Session) -> Invoice:
    inv = session.get(Invoice, invoice_id)
    if inv is None:
        raise HTTPException(404, "No such invoice.")
    return inv


@app.get("/api/invoices/{invoice_id}")
def get_invoice(invoice_id: int, session: Session = Depends(get_session)) -> dict:
    return invoices.result(_invoice(invoice_id, session), session)


@app.post("/api/invoices/{invoice_id}/recheck")
def recheck_invoice(invoice_id: int, changes: dict = Body(...), session: Session = Depends(get_session)) -> dict:
    """Correct extracted fields (e.g. a misread amount) and run the checks again."""
    try:
        return invoices.recheck(_invoice(invoice_id, session), changes, session)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc


@app.post("/api/invoices/{invoice_id}/verify")
def verify_invoice(invoice_id: int, session: Session = Depends(get_session)) -> dict:
    """The user confirmed the invoice with the supplier: remember its domain and bank account."""
    return invoices.verify(_invoice(invoice_id, session), session)


@app.get("/api/audit/subscriptions")
def audit_subscriptions(session: Session = Depends(get_session)) -> dict:
    return spend.audit(session)


@app.get("/api/audit/summary")
def audit_summary(session: Session = Depends(get_session)) -> dict:
    return spend.summary(spend.audit(session)["subscriptions"])


class _UsedToggle(BaseModel):
    used: bool | None  # None clears the user's choice: the "likely unused" rules decide again


@app.patch("/api/audit/subscriptions/{payee_id}")
def mark_used(payee_id: int, body: _UsedToggle, session: Session = Depends(get_session)) -> dict:
    payee = session.get(Payee, payee_id)
    if payee is None:
        raise HTTPException(404, "No such payee.")
    payee.user_marked_unused = None if body.used is None else not body.used
    session.add(payee)
    session.commit()
    return {"payee_id": payee_id, "used": body.used}


@app.get("/api/audit/overlaps")
def audit_overlaps(session: Session = Depends(get_session)) -> dict:
    """AI-suggested groups of overlapping tools (rule-based fallback). Suggestions, not verdicts."""
    names = {s["name"] for s in spend.audit(session)["subscriptions"]}
    return overlap_suggestions(names)


class _DraftRequest(BaseModel):
    type: Literal["verify_supplier", "cancel_subscription", "gdpr_delete"]
    invoice_id: int | None = None
    payee_id: int | None = None


@app.post("/api/actions/draft")
def draft_action(body: _DraftRequest, session: Session = Depends(get_session)) -> dict:
    """Draft an email for the user to check and send. Nothing is sent from here."""
    try:
        return email_drafter.draft(body.type, session, invoice_id=body.invoice_id, payee_id=body.payee_id)
    except email_drafter.DraftError as exc:
        raise HTTPException(exc.status, str(exc)) from exc


@app.get("/api/actions")
def list_actions(session: Session = Depends(get_session)) -> list[dict]:
    return email_drafter.history(session)


@app.post("/api/demo/reset")
def demo_reset(load: bool = True) -> dict:
    """Wipe the database and (unless load=false) load the demo statement."""
    reset_db()
    if not load:
        return {"status": "reset"}
    with Session(engine) as session:
        summary = ingest_statement(DEMO_STATEMENT.read_bytes(), DEMO_STATEMENT.name, session)
    return {"status": "reset", "ingest": summary}
