"""Price-rise detection over one subscription's charges."""

from __future__ import annotations

import statistics
from datetime import date

from app.ledger.recurring import skip_trials

MIN_RISE_PCT = 0.10
MIN_RISE_GBP = 2.00
# The new price must hold: later charges within 2% of it. Usage-billed noise (AWS) drops back.
HOLD_TOLERANCE = 0.02


def price_rise(dates: list[date], amounts: list[float]) -> dict | None:
    """The most recent charge that is ≥ 10% and ≥ £2 above the median of the 3 charges before it,
    with the price staying there since. Reported at the first charge at the new price.
    None if there's no such rise.
    """
    dates, amounts = skip_trials(dates, amounts)
    charges = sorted(zip(dates, amounts))
    for i in range(len(charges) - 1, 2, -1):
        day, new = charges[i]
        before = statistics.median(a for _, a in charges[i - 3 : i])
        rise = new - before
        held = all(abs(a - new) <= new * HOLD_TOLERANCE for _, a in charges[i + 1 :])
        first_at_new_price = charges[i - 1][1] < new * (1 - HOLD_TOLERANCE)
        if rise >= MIN_RISE_GBP and rise >= before * MIN_RISE_PCT and held and first_at_new_price:
            return {
                "from": round(before, 2),
                "to": round(new, 2),
                "percent": round(rise / before * 100),
                "month": day.strftime("%Y-%m"),
                "month_name": day.strftime("%B"),
            }
    return None
