"""The Spend Audit: subscriptions derived from the payee ledger on each request.

Subscriptions are recurring payees with category `saas`; utilities are recurring too but shown
separately. Payroll, rent, tax and income never appear (other categories). Only the user's
Used / Not used choice is stored (`Payee.user_marked_unused`).
"""

from __future__ import annotations

from collections import defaultdict

from sqlmodel import Session, select

from app.audit.breach_check import breach_message, find_breach
from app.audit.price_change import price_rise
from app.audit.unused import suite_overlap, trial_date
from app.ledger.recurring import skip_trials
from app.models import Payee, Transaction

PER_MONTH = {"weekly": 52 / 12, "monthly": 1.0, "annual": 1 / 12}


def _charges(session: Session, payees: list[Payee]) -> dict[int, list[Transaction]]:
    ids = [p.id for p in payees]
    by_payee: dict[int, list[Transaction]] = defaultdict(list)
    query = select(Transaction).where(Transaction.payee_id.in_(ids), Transaction.direction == "out")
    for t in session.exec(query.order_by(Transaction.date)):
        by_payee[t.payee_id].append(t)
    return by_payee


def _subscription(p: Payee, txns: list[Transaction], names: set[str]) -> dict:
    dates, amounts = [t.date for t in txns], [t.amount for t in txns]
    current = skip_trials(dates, amounts)[1][-1]  # the latest full-price charge
    rise = price_rise(dates, amounts)
    if rise:
        rise["message"] = (
            f"{p.canonical_name} went from £{rise['from']:.2f} → £{rise['to']:.2f} "
            f"(+{rise['percent']}%) in {rise['month_name']}."
        )
    breach = find_breach(p.canonical_name, p.known_domains or [])
    overlap = suite_overlap(p.canonical_name, names)
    trial = trial_date(dates, amounts)

    reasons = []
    if overlap:
        reasons.append(f"Overlaps with {overlap[0]} ({overlap[1]}), which you already pay for.")
    if trial:
        reasons.append(f"Started as a £1 trial on {trial:%d %b %Y} and has been paid in full every month since.")
    marked = {True: "unused", False: "used", None: None}[p.user_marked_unused]
    return {
        "payee_id": p.id,
        "name": p.canonical_name,
        "cadence": p.cadence,
        "last_charge": current,
        "monthly_cost": round(current * PER_MONTH[p.cadence], 2),
        "next_charge": p.next_expected_date,
        "first_seen": p.first_seen,
        "price_rise": rise,
        "breach": breach and {**breach, "message": breach_message(p.canonical_name, breach)},
        "overlaps_with": overlap and f"{overlap[0]} ({overlap[1]})",
        "after_trial": trial is not None,
        "unused_reasons": reasons,
        "user_marked": marked,
        # The user's choice wins; otherwise any rule above makes it a "likely unused" suggestion.
        "likely_unused": marked == "unused" if marked else bool(reasons),
    }


def audit(session: Session) -> dict:
    recurring = session.exec(select(Payee).where(Payee.is_recurring)).all()
    saas = [p for p in recurring if p.category == "saas"]
    utilities = [p for p in recurring if p.category == "utility"]
    charges = _charges(session, saas)
    names = {p.canonical_name for p in saas}
    subs = sorted((_subscription(p, charges[p.id], names) for p in saas), key=lambda s: -s["monthly_cost"])
    return {
        "subscriptions": subs,
        "utilities": [
            {"payee_id": u.id, "name": u.canonical_name, "cadence": u.cadence,
             "typical_monthly_cost": round(u.typical_amount * PER_MONTH[u.cadence], 2),
             "next_charge": u.next_expected_date}
            for u in sorted(utilities, key=lambda u: u.canonical_name)
        ],
    }


def summary(subs: list[dict]) -> dict:
    unused = [s for s in subs if s["likely_unused"]]
    monthly_savings = round(sum(s["monthly_cost"] for s in unused), 2)
    return {
        "monthly_subscription_spend": round(sum(s["monthly_cost"] for s in subs), 2),
        "subscription_count": len(subs),
        "breached_count": sum(1 for s in subs if s["breach"]),
        "price_rise_count": sum(1 for s in subs if s["price_rise"]),
        "likely_unused_count": len(unused),
        "potential_monthly_savings": monthly_savings,
        "annualised_savings": round(monthly_savings * 12, 2),
    }
