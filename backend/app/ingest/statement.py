"""Statement upload: parse → store new transactions (deduplicated) → rebuild the ledger."""

from __future__ import annotations

from sqlmodel import Session, select

from app.ingest.csv_parser import parse_csv
from app.ledger.payee_builder import rebuild_ledger
from app.models import Payee, Transaction


def ingest_statement(data: bytes, file_name: str, session: Session) -> dict:
    parsed = parse_csv(data)
    # Re-uploading is safe: a (date, amount, description) already stored is skipped.
    seen = {
        (d, a, desc)
        for d, a, desc in session.exec(select(Transaction.date, Transaction.amount, Transaction.raw_description))
    }
    new = 0
    for row in parsed.rows:
        key = (row.date, row.amount, row.description)
        if key in seen:
            continue
        seen.add(key)
        session.add(
            Transaction(
                date=row.date,
                raw_description=row.description,
                amount=row.amount,
                direction=row.direction,
                counterparty_sort_code=row.sort_code,
                counterparty_account_masked=row.account_masked,
                source_file=file_name,
            )
        )
        new += 1
    session.flush()
    sources = rebuild_ledger(session)
    dates = [r.date for r in parsed.rows]
    return {
        "file": file_name,
        "rows_parsed": len(parsed.rows),
        "rows_new": new,
        "rows_duplicate": len(parsed.rows) - new,
        "rows_skipped": parsed.skipped,
        "date_range": [min(dates).isoformat(), max(dates).isoformat()] if dates else None,
        "payee_count": len(session.exec(select(Payee.id)).all()),
        # How each distinct description was named: directory / cache / llm / fallback.
        "normaliser": dict(sources),
    }
