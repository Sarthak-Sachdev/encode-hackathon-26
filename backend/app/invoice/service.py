"""Invoice Check: read → extract → match supplier → run the rules → store the assessment."""

from __future__ import annotations

import re
from datetime import date

from rapidfuzz import fuzz
from sqlmodel import Session, select

from app.ingest.pii_mask import mask_account, mask_text
from app.invoice.extractor import domain_of, extract, parse_email, pdf_text
from app.invoice.risk_rules import Context, run_rules
from app.invoice.verdict import decide, summarise
from app.models import DraftAction, Invoice, Payee, RiskAssessment, Transaction

NAME_MATCH = 85
_LEGAL = re.compile(r"\b(ltd|limited|plc|llp|inc|co|company)\b\.?", re.I)


def _norm_name(name: str) -> str:
    return " ".join(re.sub(r"[^\w\s]", " ", _LEGAL.sub("", name.lower())).split())


def match_payee(inv: Invoice, payees: list[Payee]) -> Payee | None:
    """A known email domain wins; otherwise the closest supplier name (≥ 85)."""
    if inv.sender_domain:
        for p in payees:
            if inv.sender_domain in (p.known_domains or []):
                return p
    if not inv.supplier_name:
        return None
    target = _norm_name(inv.supplier_name)
    scored = [(fuzz.ratio(target, _norm_name(p.canonical_name)), p) for p in payees if p.category != "income"]
    best = max(scored, key=lambda s: s[0], default=(0, None))
    return best[1] if best[0] >= NAME_MATCH else None


def check_invoice(pdf: bytes, file_name: str, email_raw: str | None, session: Session) -> dict:
    text = pdf_text(pdf)
    fields, source = extract(text)
    email = parse_email(email_raw) if email_raw and email_raw.strip() else None
    sender = (email.sender_email if email and email.sender_email else None) or fields.supplier_email
    inv = Invoice(
        file_name=file_name,
        sender_email=sender,
        sender_domain=domain_of(sender),
        reply_to=email.reply_to if email and email.reply_to != sender else None,
        email_subject=email.subject if email else "",
        email_text=mask_text(email.body) if email else "",
        supplier_name=fields.supplier_name,
        invoice_number=fields.invoice_number,
        issue_date=fields.issue_date,
        due_date=fields.due_date,
        amount=fields.amount,
        currency=fields.currency or "GBP",
        bank_sort_code=fields.bank.sort_code,
        bank_account_masked=mask_account(fields.bank.account_number),
        iban_masked=mask_text(fields.bank.iban) if fields.bank.iban else None,
        raw_text=mask_text(text),
        extraction_source=source,
    )
    # Checking the same document again replaces the earlier check instead of flagging a duplicate.
    for old in session.exec(select(Invoice).where(
        Invoice.invoice_number == inv.invoice_number, Invoice.amount == inv.amount,
        Invoice.bank_account_masked == inv.bank_account_masked, Invoice.sender_domain == inv.sender_domain,
    )).all():
        _delete(old, session)
    session.add(inv)
    session.flush()
    return assess(inv, session)


def _delete(inv: Invoice, session: Session) -> None:
    for a in session.exec(select(RiskAssessment).where(RiskAssessment.invoice_id == inv.id)).all():
        session.delete(a)
    for d in session.exec(select(DraftAction).where(DraftAction.invoice_id == inv.id)).all():
        session.delete(d)
    session.delete(inv)
    session.flush()


def assess(inv: Invoice, session: Session) -> dict:
    payees = list(session.exec(select(Payee)).all())
    payee = match_payee(inv, payees)
    inv.matched_payee_id = payee.id if payee else None
    ctx = Context(
        invoice=inv,
        payee=payee,
        payees=payees,
        text="\n".join([inv.raw_text, inv.email_subject, inv.email_text]),
        transactions=list(session.exec(select(Transaction)).all()),
        other_invoices=list(session.exec(select(Invoice).where(Invoice.id != inv.id)).all()),
    )
    flags = run_rules(ctx)
    verdict, score = decide(flags)
    for old in session.exec(select(RiskAssessment).where(RiskAssessment.invoice_id == inv.id)).all():
        session.delete(old)
    session.add(inv)
    session.add(RiskAssessment(invoice_id=inv.id, verdict=verdict, score=score, flags=[f.to_dict() for f in flags]))
    session.commit()
    return result(inv, session)


def result(inv: Invoice, session: Session) -> dict:
    a = session.exec(select(RiskAssessment).where(RiskAssessment.invoice_id == inv.id)).first()
    payee = session.get(Payee, inv.matched_payee_id) if inv.matched_payee_id else None
    return {
        "invoice": inv.model_dump(exclude={"raw_text", "email_text"}),
        "assessment": {"verdict": a.verdict, "score": a.score, "flags": a.flags} if a else None,
        "summary": summarise(a.verdict, len(a.flags), payee.canonical_name if payee else None) if a else "",
        "matched_payee": (
            {"id": payee.id, "canonical_name": payee.canonical_name, "txn_count": payee.txn_count,
             "category": payee.category, "typical_amount": payee.typical_amount,
             "known_domains": payee.known_domains, "known_bank_accounts": payee.known_bank_accounts}
            if payee else None
        ),
    }


EDITABLE = {"supplier_name", "sender_email", "invoice_number", "issue_date", "due_date", "amount",
            "bank_sort_code", "bank_account"}


def recheck(inv: Invoice, changes: dict, session: Session) -> dict:
    """Apply the user's corrections to the extracted fields, then run the rules again."""
    for key, value in changes.items():
        if key not in EDITABLE:
            raise ValueError(f"{key} can't be edited")
        if key == "bank_account":
            inv.bank_account_masked = mask_account(value)
        elif key == "sender_email":
            inv.sender_email, inv.sender_domain = value, domain_of(value)
        elif key == "amount":
            inv.amount = float(value) if value not in (None, "") else None
        elif key in ("issue_date", "due_date"):
            setattr(inv, key, date.fromisoformat(value) if value else None)
        else:
            setattr(inv, key, value or None)
    return assess(inv, session)


def verify(inv: Invoice, session: Session) -> dict:
    """The user confirmed this invoice with the supplier: the ledger learns its domain and account."""
    payee = session.get(Payee, inv.matched_payee_id) if inv.matched_payee_id else None
    if payee is None:
        name = inv.supplier_name or inv.sender_domain or "Unknown supplier"
        payee = session.exec(select(Payee).where(Payee.canonical_name == name)).first() or Payee(
            canonical_name=name, category="supplier")
    domains = list(payee.known_domains or [])
    if inv.sender_domain and inv.sender_domain not in domains:
        domains.append(inv.sender_domain)
    accounts = list(payee.known_bank_accounts or [])
    if inv.bank_sort_code and inv.bank_account_masked:
        last4 = inv.bank_account_masked[-4:]
        if not any(a["sort_code"] == inv.bank_sort_code and a["acct_last4"] == last4 for a in accounts):
            accounts.append({"sort_code": inv.bank_sort_code, "acct_last4": last4, "source": "verified_invoice"})
    payee.known_domains, payee.known_bank_accounts = domains, accounts
    session.add(payee)
    session.flush()
    inv.matched_payee_id, inv.verified = payee.id, True
    session.add(inv)
    session.commit()
    out = assess(inv, session)
    out["payee"] = payee.model_dump()
    return out
