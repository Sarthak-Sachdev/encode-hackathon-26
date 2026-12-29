"""Build the payee ledger from every stored transaction.

Rebuilt from scratch on each upload (cheap: labels come from the directory or the cache),
so re-uploading or uploading overlapping statements always gives the same ledger.
Payee rows are matched by canonical name, so their ids and user flags survive a rebuild.
"""

from __future__ import annotations

import json
import statistics
from collections import Counter, defaultdict

from sqlmodel import Session, select

from app.config import REPO_ROOT
from app.ledger.normaliser import Label, normalise
from app.ledger.recurring import detect_recurring
from app.models import Invoice, Payee, Transaction

# The demo's supplier list: in the real product this comes from the accounting system
# or from past invoices (Phase 3.5). Matched on sort code + last 4 digits only.
SUPPLIERS_FILE = REPO_ROOT / "sample-data" / "suppliers.json"


def _load_suppliers() -> dict[tuple[str, str], dict]:
    if not SUPPLIERS_FILE.exists():
        return {}
    return {(s["sort_code"], s["account"][-4:]): s for s in json.loads(SUPPLIERS_FILE.read_text())}


def supplier_record(payee: Payee) -> dict | None:
    """The business's own record (email, phone) for a payee, found by the bank account it was paid at."""
    suppliers = _load_suppliers()
    for acct in payee.known_bank_accounts or []:
        if (acct["sort_code"], acct["acct_last4"]) in suppliers:
            return suppliers[(acct["sort_code"], acct["acct_last4"])]
    return None


def _account(t: Transaction) -> tuple[str, str] | None:
    if t.counterparty_sort_code and t.counterparty_account_masked:
        return t.counterparty_sort_code, t.counterparty_account_masked[-4:]
    return None


def rebuild_ledger(session: Session) -> Counter:
    """Group transactions into payees and recompute their stats. Returns label sources by count."""
    txns = sorted(session.exec(select(Transaction)).all(), key=lambda t: (t.date, t.id))
    suppliers = _load_suppliers()
    labels = normalise([t.raw_description for t in txns], session)

    # Bank transfers group by counterparty account first: one name per account.
    by_account: dict[tuple[str, str], Label] = {}
    for t in txns:
        acct = _account(t)
        if acct and acct not in by_account:
            if acct in suppliers:
                by_account[acct] = Label(suppliers[acct]["name"], "supplier", "supplier_list")
            else:
                label = labels[t.raw_description]
                # A transfer to a business account we can't place is most likely a supplier.
                category = "supplier" if label.category == "other" else label.category
                by_account[acct] = Label(label.canonical_name, category, label.source)

    groups: dict[str, list[Transaction]] = defaultdict(list)
    category_of: dict[str, str] = {}
    for t in txns:
        acct = _account(t)
        label = by_account[acct] if acct else labels[t.raw_description]
        groups[label.canonical_name].append(t)
        if t.direction == "out" or label.canonical_name not in category_of:
            category_of[label.canonical_name] = label.category if t.direction == "out" else "income"

    existing = {p.canonical_name: p for p in session.exec(select(Payee)).all()}
    referenced = set(session.exec(select(Invoice.matched_payee_id)).all())
    for name, payee in existing.items():
        if name not in groups and payee.id not in referenced:  # keep suppliers learned from invoices
            session.delete(payee)
    for name, ts in groups.items():
        payee = existing.get(name) or Payee(canonical_name=name)
        outs = [t for t in ts if t.direction == "out"]
        basis = outs or ts
        amounts = [t.amount for t in basis]
        payee.category = category_of[name]
        payee.first_seen, payee.last_seen = ts[0].date, ts[-1].date
        payee.txn_count = len(ts)
        payee.typical_amount = round(statistics.median(amounts), 2)
        payee.amount_stddev = round(statistics.pstdev(amounts), 2)
        cadence, next_date = (
            detect_recurring([t.date for t in outs], amounts, usage_billed=payee.category == "utility")
            if outs
            else (None, None)
        )
        payee.is_recurring, payee.cadence, payee.next_expected_date = cadence is not None, cadence, next_date
        accounts = sorted({a for t in ts if (a := _account(t))})
        # Accounts confirmed through "Mark as verified" on an invoice are kept, not just the statement's.
        verified = [a for a in (payee.known_bank_accounts or [])
                    if a.get("source") == "verified_invoice" and (a["sort_code"], a["acct_last4"]) not in accounts]
        payee.known_bank_accounts = [{"sort_code": sc, "acct_last4": last4} for sc, last4 in accounts] + verified
        domains = list(payee.known_domains or [])
        for acct in accounts:
            if acct in suppliers and suppliers[acct]["domain"] not in domains:
                domains.append(suppliers[acct]["domain"])
        payee.known_domains = domains
        session.add(payee)
        session.flush()
        for t in ts:
            t.payee_id = payee.id
            session.add(t)
    session.commit()
    return Counter(label.source for label in labels.values())
