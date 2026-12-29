"""Invoice reading: PDF text, email headers, and field extraction.

The AI extracts the fields from the invoice text, with account numbers masked first. Regex fills
any field the AI missed, or all of them if the AI is off. Bank details always come from the
regex when it finds them: the AI only ever sees the last 4 digits, and the full numbers exist only
in memory, long enough to mask them for storage.
"""

from __future__ import annotations

import io
import logging
import re
from dataclasses import dataclass
from datetime import date, datetime
from email import message_from_bytes, policy
from email.utils import parseaddr

import pdfplumber
from pydantic import BaseModel

from app.ingest.pii_mask import mask_text
from app.llm.client import complete_json, llm_enabled

log = logging.getLogger(__name__)


class InvoiceReadError(ValueError):
    """The upload can't be read as a text invoice. The message is shown to the user."""


class BankDetails(BaseModel):
    sort_code: str | None = None
    account_number: str | None = None
    iban: str | None = None


class InvoiceFields(BaseModel):
    supplier_name: str | None = None
    supplier_email: str | None = None
    invoice_number: str | None = None
    issue_date: date | None = None
    due_date: date | None = None
    amount: float | None = None
    currency: str = "GBP"
    bank: BankDetails = BankDetails()
    payment_instructions_text: str = ""
    notes_text: str = ""


@dataclass
class EmailInfo:
    sender_email: str | None
    reply_to: str | None
    subject: str
    body: str


def domain_of(address: str | None) -> str | None:
    return address.rsplit("@", 1)[1].lower() if address and "@" in address else None


def pdf_text(data: bytes) -> str:
    if not data.startswith(b"%PDF"):
        raise InvoiceReadError("That file isn't a PDF. Upload the invoice as a PDF.")
    try:
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            text = "\n".join(page.extract_text() or "" for page in pdf.pages)
    except Exception as exc:  # noqa: BLE001 - pdfplumber raises many types for broken files
        log.warning("Could not open PDF: %s", exc)
        raise InvoiceReadError("That PDF couldn't be opened. Is it damaged or password-protected?") from exc
    if len(text.strip()) < 30:
        raise InvoiceReadError(
            "This PDF has no readable text: it looks like a scanned image. "
            "Ask the supplier for the original PDF invoice."
        )
    return text


def parse_email(raw: str) -> EmailInfo:
    """Parse a pasted email or a .eml file. Text without headers is treated as the body."""
    msg = message_from_bytes(raw.encode("utf-8"), policy=policy.default)  # bytes, so charsets decode
    if not msg.keys():
        return EmailInfo(None, None, "", raw)
    body_part = msg.get_body(preferencelist=("plain",)) if msg.is_multipart() else msg
    try:
        body = body_part.get_content() if body_part else ""
    except (LookupError, KeyError):  # unknown charset: keep the raw payload
        body = str(msg.get_payload())
    sender = parseaddr(str(msg.get("From", "")))[1].lower() or None
    reply_to = parseaddr(str(msg.get("Reply-To", "")))[1].lower() or None
    return EmailInfo(sender, reply_to, str(msg.get("Subject", "")), body)


# ---------- Regex extraction (the fallback, and the source of bank details) ----------

_MONEY = r"£\s?([\d,]+\.\d{2})"


def _date(text: str | None) -> date | None:
    for fmt in ("%d %B %Y", "%d %b %Y", "%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime((text or "").strip(), fmt).date()
        except ValueError:
            continue
    return None


def _search(pattern: str, text: str, flags: int = re.I) -> str | None:
    m = re.search(pattern, text, flags)
    return m.group(1).strip() if m else None


def _between(text: str, start: str, end: str) -> str:
    m = re.search(rf"{start}(.*?)(?:{end})", text, re.M | re.S | re.I)
    return m.group(1).strip() if m else ""


def extract_fields(text: str) -> InvoiceFields:
    first_line = next((line for line in text.splitlines() if line.strip()), "")
    supplier = re.sub(r"\s*\bINVOICE\b.*$", "", first_line, flags=re.I).strip() or None
    amount = _search(rf"\bTotal(?: due| amount| payable)?\b[^£\n]*{_MONEY}", text)
    if amount is None:  # no "Total" line: take the largest amount on the page
        amounts = [float(a.replace(",", "")) for a in re.findall(_MONEY, text)]
        amount_value = max(amounts) if amounts else None
    else:
        amount_value = float(amount.replace(",", ""))
    iban = _search(r"\bIBAN:?\s*([A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?)", text, 0)
    return InvoiceFields(
        supplier_name=supplier,
        supplier_email=_search(r"([\w.+-]+@[\w-]+(?:\.[\w-]+)+)", text),
        invoice_number=_search(r"Invoice (?:number|no\.?|#)\s*:?\s*([A-Z0-9][A-Z0-9/-]*\d)", text),
        issue_date=_date(_search(r"Invoice date:?\s*(\d{1,2} \w+ \d{4}|\d{1,2}/\d{1,2}/\d{4})", text)),
        due_date=_date(_search(r"Due date:?\s*(\d{1,2} \w+ \d{4}|\d{1,2}/\d{1,2}/\d{4})", text)),
        amount=amount_value,
        bank=BankDetails(
            sort_code=_search(r"Sort code:?\s*(\d{2}-\d{2}-\d{2})", text) or _search(r"\b(\d{2}-\d{2}-\d{2})\b", text),
            account_number=_search(r"Account (?:number|no\.?):?\s*(\d{8})\b", text),
            iban=iban.replace(" ", "") if iban else None,
        ),
        payment_instructions_text=_between(text, r"^Payment details\s*$", r"^Notes\s*$|\Z"),
        notes_text=_between(text, r"^Notes\s*$", r"^[^\n]*registered in|\Z"),
    )


# ---------- AI extraction ----------

_PROMPT = """Extract the fields of this supplier invoice. Use null for anything not shown.
Dates as YYYY-MM-DD. `amount` is the total due as a number. Account numbers are masked
(****1234): copy them as shown.

INVOICE TEXT:
"""


def extract(text: str) -> tuple[InvoiceFields, str]:
    """Return (fields, source) where source is "llm" or "fallback"."""
    regex = extract_fields(text)
    prompt = _PROMPT + mask_text(text)
    result, source = complete_json(prompt, InvoiceFields, fallback=lambda: regex)
    if source == "fallback" and llm_enabled():
        log.warning("Invoice extraction failed once; retrying")
        result, source = complete_json(prompt, InvoiceFields, fallback=lambda: regex)
    if source == "fallback":
        return regex, source
    # AI first, regex for gaps; bank details from the regex (the AI only saw masked numbers).
    merged = result.model_copy(
        update={k: getattr(regex, k) for k in InvoiceFields.model_fields if getattr(result, k) in (None, "")}
    )
    merged.bank = BankDetails(
        sort_code=regex.bank.sort_code or result.bank.sort_code,
        account_number=regex.bank.account_number or result.bank.account_number,
        iban=regex.bank.iban or result.bank.iban,
    )
    return merged, source
