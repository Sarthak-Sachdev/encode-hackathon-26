"""Drafted emails: the app drafts, the human sends.

Each draft starts from a plain template filled with facts from the database, so it works
with no AI. The AI may then reword the subject and body. Its version is used only if it passes a
fact check (every required fact kept, no new amounts, dates, addresses or links, placeholders left
alone); otherwise the template is used and the reason logged. The AI never chooses the recipient:
`to` comes from the business's own records, never from the invoice being checked.
"""

from __future__ import annotations

import logging
import re
from datetime import date

from pydantic import BaseModel
from sqlmodel import Session, select

from app.audit import subscriptions as spend
from app.audit.breach_check import find_breach
from app.ingest.pii_mask import mask_text
from app.invoice.risk_rules import money
from app.ledger.payee_builder import supplier_record
from app.llm.client import complete_json
from app.models import DraftAction, Invoice, Payee, RiskAssessment

log = logging.getLogger(__name__)

SIGN_OFF = "Kind regards,\n{{your_name}}\n{{your_business}}"


class DraftError(Exception):
    """A draft that can't be made: `status` is the HTTP status to answer with."""

    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


class Draft(BaseModel):
    subject: str
    body: str


def _day(d: date | str | None) -> str:
    if isinstance(d, str):
        d = date.fromisoformat(d)
    return f"{d.day} {d:%b %Y}" if d else ""  # no %-d: it fails on Windows


# --- verify_supplier ---------------------------------------------------------------------------

def _concerns(inv: Invoice, rule_ids: set[str]) -> list[str]:
    """One plain sentence per warning sign, for the supplier to read."""
    out = []
    if "BANK_DETAILS_CHANGED" in rule_ids:
        out.append(f"It asks us to pay new bank details (sort code {inv.bank_sort_code}), "
                   "not the account we have paid you at before.")
    if rule_ids & {"LOOKALIKE_DOMAIN", "DOMAIN_MISMATCH"}:
        out.append(f"It was sent from {inv.sender_domain}, which is not the email address we have for you.")
    if "FREEMAIL_SENDER" in rule_ids:
        out.append("It was sent from a personal webmail address.")
    if "NEW_PAYEE_HIGH_VALUE" in rule_ids:
        out.append("We have no record of paying you before.")
    if "AMOUNT_ANOMALY" in rule_ids:
        out.append("The amount is much higher than we usually pay you.")
    if "DUPLICATE_INVOICE" in rule_ids:
        out.append("It looks like an invoice we have already received or paid.")
    if "URGENCY_LANGUAGE" in rule_ids:
        out.append("It asks us to pay urgently.")
    return out


def _verify(inv: Invoice, session: Session) -> dict:
    a = session.exec(select(RiskAssessment).where(RiskAssessment.invoice_id == inv.id)).first()
    rule_ids = {f["rule_id"] for f in a.flags} if a else set()
    payee = session.get(Payee, inv.matched_payee_id) if inv.matched_payee_id else None
    record = supplier_record(payee) if payee else None
    name = payee.canonical_name if payee else (inv.supplier_name or "the supplier")
    number = inv.invoice_number or "(no number)"
    amount = money(inv.amount) if inv.amount is not None else "(amount unclear)"

    known = set(payee.known_domains if payee else []) | ({record["email"].split("@")[1]} if record else set())
    to = record["email"] if record else None
    sender = inv.sender_email or inv.sender_domain or "the invoice's sender"
    if to:
        to_note = f"{to} is from your supplier records, not the address on the invoice ({sender})."
    else:
        to_note = (f"There is no contact for {name} in your records. Find their email or phone yourself "
                   "(their website or an older invoice), not from this invoice or its email.")

    concerns = _concerns(inv, rule_ids)
    reasons = ("Before we pay it, we would like to check it is genuine, because:\n"
               + "\n".join(f"- {c}" for c in concerns)) if concerns else \
        "Before we pay it, we would like to check it is genuine."
    bank_q = " and whether your bank details have changed" if "BANK_DETAILS_CHANGED" in rule_ids else ""
    dated = f", dated {_day(inv.issue_date)}," if inv.issue_date else ""
    body = (
        f"Hello {name} accounts team,\n\n"
        f"We have received invoice {number} for {amount}{dated} that appears to come from you. {reasons}\n\n"
        f"Please could you confirm by phone whether you sent this invoice{bank_q}. "
        "You can reach us on {{your_phone}}. We will not pay it until we have spoken to you.\n\n"
        "If you did not send it, someone may be pretending to be you, and you may want to warn your "
        "other customers.\n\n" + SIGN_OFF
    )
    if record and record.get("phone"):
        phone = f"on {record['phone']} (from your supplier records)"
    elif payee:
        phone = "on a number from your own records"
    else:
        phone = "on a number you look up yourself, such as on their website"
    checklist = [
        f"Call {name} {phone}. Never use a number from the invoice or its email.",
        "Do not pay until they confirm the invoice and the bank details.",
        "If it's fraud: tell your bank straight away, and report it to Report Fraud "
        "(reportfraud.police.uk or 0300 123 2040; in Scotland, Police Scotland on 101).",
    ]
    if payee:
        checklist.append(f"If {name} didn't send it, warn them: their email may be impersonated or hacked.")
    blocked = [inv.sender_domain] if inv.sender_domain and inv.sender_domain not in known else []
    return {
        "to": to, "to_note": to_note, "blocked_domains": blocked, "checklist": checklist, "notes": [],
        "draft": Draft(subject=f"Please confirm invoice {number} ({amount})", body=body),
        "facts": [number, amount, name], "payee_id": payee.id if payee else None,
    }


# --- cancel_subscription and gdpr_delete -------------------------------------------------------

def _subscription(payee: Payee, session: Session) -> dict | None:
    return next((s for s in spend.audit(session)["subscriptions"] if s["payee_id"] == payee.id), None)


def _cancel(payee: Payee, session: Session) -> dict:
    name, sub = payee.canonical_name, _subscription(payee, session)
    per = {"weekly": "a week", "monthly": "a month", "annual": "a year"}
    paying = f" We currently pay {money(sub['last_charge'])} {per[sub['cadence']]}." if sub else ""
    body = (
        f"Hello {name} team,\n\n"
        f"Please cancel our {name} subscription for the account registered to {{{{account_email}}}}, "
        f"from the end of the current billing period, and stop all further charges to our card.{paying}\n\n"
        "Please confirm the cancellation in writing, and send a final invoice showing any amount "
        "still due or any credit owed to us.\n\n" + SIGN_OFF
    )
    checklist = [
        f"If {name}'s billing settings have a cancel button, use that and keep the confirmation; "
        "send this email only if they don't.",
        "Download any files or data you still need before the account closes.",
        f"Remove your card from the {name} account.",
    ]
    if sub and sub.get("next_charge"):
        checklist.append(f"Check your next statement: there should be no {name} charge on or after "
                         f"{_day(sub['next_charge'])}.")
    return {
        "to": None, "to_note": f"Send it to {name}'s support or billing address.", "blocked_domains": [],
        "checklist": checklist, "notes": [],
        "draft": Draft(subject=f"Please cancel our {name} subscription", body=body),
        "facts": [name] + ([money(sub["last_charge"])] if sub else []), "payee_id": payee.id,
    }


DEFAULT_DATA = ["account and contact details", "billing and payment details", "usage data"]


def _join(items: list[str]) -> str:
    return ", ".join(items[:-1]) + f" and {items[-1]}" if len(items) > 1 else items[0]


def _gdpr(payee: Payee, session: Session) -> dict:
    name = payee.canonical_name
    breach = find_breach(name, payee.known_domains or [])
    data = _join(breach["data_types"] if breach and breach.get("data_types") else DEFAULT_DATA)
    why = (f"You reported a data breach on {_day(breach['breach_date'])} that exposed {data}. "
           "We no longer want you to hold our data.\n\n") if breach else ""
    body = (
        f"Hello {name} data protection team,\n\n"
        f"{why}"
        "Under the right to erasure (Article 17 of the UK GDPR), please erase all personal data you "
        "hold about our business account and the people who use it, registered to {{account_email}}. "
        f"This includes {'the data exposed in the breach' if breach else data}.\n\n"
        "Please confirm within one month of receiving this request that the data has been erased, or "
        "tell us the legal grounds for keeping any of it.\n\n" + SIGN_OFF
    )
    checklist = [f"Cancel the {name} subscription first, if you no longer use it."]
    if breach:
        card = [t for t in breach.get("data_types", []) if "card" in t]
        exposed = f" (the breach exposed {_join(card)})" if card else ""
        checklist.append(f"Consider replacing the card used with {name}{exposed}, and change your {name} password.")
    checklist += [
        f"Send it to {name}'s data protection contact, listed in its privacy policy.",
        "Keep a copy and the date you sent it: the one-month deadline starts when they receive it.",
    ]
    facts = [name, "Article 17", data] + ([_day(breach["breach_date"])] if breach else [])
    return {
        "to": None, "to_note": f"Send it to {name}'s data protection contact (see its privacy policy).",
        "blocked_domains": [], "checklist": checklist,
        "notes": ["This is a template to help you exercise your rights, not legal advice."],
        "draft": Draft(subject=f"Request to erase our data (UK GDPR Article 17): {name}", body=body),
        "facts": facts, "payee_id": payee.id,
    }


# --- AI rewording with a fact check ------------------------------------------------------------

PLACEHOLDER = re.compile(r"\{\{\w+\}\}")
_CHECKED = [
    re.compile(r"\d+"),  # any number: amounts, dates, sort codes, phone numbers, invoice numbers
    re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"),  # email addresses
    re.compile(r"\b(?:https?://|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|co\.uk|net|org|io|app|uk)\b"),  # links, domains
    PLACEHOLDER,
]


def fact_check(template: Draft, candidate: Draft, facts: list[str]) -> str | None:
    """Why `candidate` can't replace `template`, or None if it is safe to use."""
    old, new = template.subject + "\n" + template.body, candidate.subject + "\n" + candidate.body
    for fact in facts:
        if fact not in candidate.body:
            return f"dropped {fact!r}"
    for pattern in _CHECKED:
        invented = set(pattern.findall(new)) - set(pattern.findall(old))
        if invented:
            return f"added {sorted(invented)}"
    removed = set(PLACEHOLDER.findall(old)) - set(PLACEHOLDER.findall(new))
    return f"removed {sorted(removed)}" if removed else None


_PROMPT = """Reword this email so it reads naturally, concise and professional, in UK English.
Rules: keep every fact exactly as written (names, invoice numbers, amounts, dates, sort codes,
domains). Do not add any fact, amount, date, email address, phone number or link. Keep every
{{placeholder}} exactly as it is. Keep the bullet points if there are any.

Subject: %s

%s"""


def _reword(template: Draft, facts: list[str]) -> tuple[Draft, str]:
    prompt = mask_text(_PROMPT % (template.subject, template.body))
    candidate, source = complete_json(prompt, Draft, lambda: template, max_tokens=1500)
    if source != "llm":
        return template, "fallback"
    problem = fact_check(template, candidate, facts)
    if problem:
        log.warning("AI draft failed the fact check (%s): using the template", problem)
        return template, "fallback"
    return candidate, "llm"


# --- entry point -------------------------------------------------------------------------------

def draft(kind: str, session: Session, invoice_id: int | None = None, payee_id: int | None = None) -> dict:
    if kind == "verify_supplier":
        if invoice_id is None:
            raise DraftError(400, "verify_supplier needs an invoice_id.")
        inv = session.get(Invoice, invoice_id)
        if inv is None:
            raise DraftError(404, "No such invoice.")
        parts = _verify(inv, session)
    else:
        if payee_id is None:
            raise DraftError(400, f"{kind} needs a payee_id.")
        payee = session.get(Payee, payee_id)
        if payee is None:
            raise DraftError(404, "No such payee.")
        parts = (_cancel if kind == "cancel_subscription" else _gdpr)(payee, session)

    text, source = _reword(parts["draft"], parts["facts"])
    row = DraftAction(type=kind, target_payee_id=parts["payee_id"], invoice_id=invoice_id,
                      to=parts["to"], subject=text.subject, body=text.body)
    session.add(row)
    session.commit()
    return {
        "id": row.id, "type": kind, "to": parts["to"], "to_note": parts["to_note"],
        "blocked_domains": parts["blocked_domains"], "subject": text.subject, "body": text.body,
        "checklist": parts["checklist"], "notes": parts["notes"], "source": source,
    }


def history(session: Session) -> list[dict]:
    rows = session.exec(select(DraftAction).order_by(DraftAction.id.desc())).all()
    return [{"id": r.id, "type": r.type, "to": r.to, "subject": r.subject, "created_at": r.created_at,
             "invoice_id": r.invoice_id, "payee_id": r.target_payee_id} for r in rows]
