"""Parse a bank statement CSV export into transactions.

Copes with the usual UK bank export differences: a signed Amount column or separate
money-out / money-in columns, `£1,234.56` amounts, and DD/MM/YYYY or ISO dates.
Account numbers are masked here, so the full number never leaves this module.
"""

from __future__ import annotations

import csv
import io
import re
from dataclasses import dataclass, field
from datetime import date, datetime

from app.ingest.pii_mask import mask_account

# Lower-cased header names each field may appear under.
COLUMNS = {
    "date": ["date", "transaction date", "posted date", "posting date", "value date"],
    "description": ["description", "details", "narrative", "transaction description", "merchant", "memo", "payee"],
    "amount": ["amount", "value", "amount (gbp)"],
    "debit": ["money out", "paid out", "debit", "debit amount", "withdrawals", "out"],
    "credit": ["money in", "paid in", "credit", "credit amount", "deposits", "in"],
    "sort_code": ["counterparty sort code", "sort code"],
    "account": ["counterparty account", "counterparty account number", "account number"],
}
DATE_FORMATS = ["%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%y", "%d %b %Y"]


@dataclass
class ParsedRow:
    date: date
    description: str
    amount: float  # always positive; see direction
    direction: str  # "in" / "out"
    sort_code: str | None = None
    account_masked: str | None = None


@dataclass
class ParseResult:
    rows: list[ParsedRow] = field(default_factory=list)
    skipped: list[dict] = field(default_factory=list)  # [{"line": 3, "reason": "..."}]


class StatementFormatError(ValueError):
    """The file is not a statement we can read (e.g. no date or amount columns)."""


def parse_amount(text: str) -> float | None:
    s = (text or "").strip().replace("£", "").replace(",", "").replace(" ", "")
    if not s:
        return None
    negative = s.startswith("(") and s.endswith(")")
    s = s.strip("()")
    value = float(s)  # raises ValueError on junk
    return -value if negative else value


def parse_date(text: str) -> date:
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(text.strip(), fmt).date()
        except ValueError:
            continue
    raise ValueError(f"unrecognised date {text!r}")


def _find_columns(headers: list[str]) -> dict[str, str]:
    lower = {h.strip().lower(): h for h in headers if h}
    found = {}
    for key, names in COLUMNS.items():
        for name in names:
            if name in lower:
                found[key] = lower[name]
                break
    if "date" not in found or "description" not in found:
        raise StatementFormatError("needs a date column and a description column")
    if "amount" not in found and not ("debit" in found and "credit" in found):
        raise StatementFormatError("needs an Amount column, or Money Out and Money In columns")
    return found


# Files people pick by mistake: spreadsheets (zip), PDFs, images. Text CSVs never hold a NUL byte.
_BINARY_PREFIXES = (b"PK\x03\x04", b"%PDF", b"\x89PNG", b"\xff\xd8\xff", b"GIF8", b"\xd0\xcf\x11\xe0")


def parse_csv(data: bytes) -> ParseResult:
    if data.startswith(_BINARY_PREFIXES) or b"\x00" in data[:4096]:
        raise StatementFormatError(
            "that file isn't a CSV (it looks like a spreadsheet, PDF or image). Export the statement from your bank as CSV."
        )
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = data.decode("latin-1")
    reader = csv.DictReader(io.StringIO(text))
    cols = _find_columns(reader.fieldnames or [])
    result = ParseResult()
    for line, raw in enumerate(reader, start=2):  # line 1 is the header

        def get(key: str) -> str:
            return (raw.get(cols[key]) or "").strip() if key in cols else ""

        try:
            day = parse_date(get("date"))
        except ValueError as exc:
            result.skipped.append({"line": line, "reason": str(exc)})
            continue
        description = re.sub(r"\s+", " ", get("description"))
        if not description:
            result.skipped.append({"line": line, "reason": "empty description"})
            continue
        try:
            if "amount" in cols:
                signed = parse_amount(get("amount"))
            else:
                out, inc = parse_amount(get("debit")), parse_amount(get("credit"))
                signed = -abs(out) if out else (abs(inc) if inc else None)
        except ValueError:
            result.skipped.append({"line": line, "reason": "unreadable amount"})
            continue
        if not signed:
            result.skipped.append({"line": line, "reason": "no amount"})
            continue
        result.rows.append(
            ParsedRow(
                date=day,
                description=description,
                amount=round(abs(signed), 2),
                direction="out" if signed < 0 else "in",
                sort_code=get("sort_code") or None,
                account_masked=mask_account(get("account")),
            )
        )
    if not result.rows:
        first = result.skipped[0] if result.skipped else None
        why = f" (line {first['line']}: {first['reason']})" if first else ""
        raise StatementFormatError(f"it has no transactions{why}.")
    return result
