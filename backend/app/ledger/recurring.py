"""Recurring-charge detection from a payee's payment dates and amounts."""

from __future__ import annotations

import statistics
from datetime import date, timedelta

# name, min gap (days), max gap, minimum number of charges
CADENCES = [("weekly", 6, 8, 3), ("monthly", 27, 33, 3), ("annual", 350, 380, 2)]
# Amount variation allowed, as stddev / mean. 20% still lets a mid-period price rise
# (Adobe +40% for half the period ≈ 17%) count as the same subscription.
MAX_VARIATION = 0.20


def detect_recurring(
    dates: list[date], amounts: list[float], *, usage_billed: bool = False
) -> tuple[str | None, date | None]:
    """Return (cadence, next_expected_date), or (None, None) if the charges aren't recurring.

    `usage_billed` (utilities: a seasonal gas bill swings ±50%) skips the amount check.
    """
    if len(dates) < 2:
        return None, None
    days = sorted(dates)
    gaps = [(b - a).days for a, b in zip(days, days[1:])]
    mean = statistics.fmean(amounts)
    if mean <= 0 or (not usage_billed and statistics.pstdev(amounts) / mean >= MAX_VARIATION):
        return None, None
    for name, lo, hi, min_count in CADENCES:
        if len(days) >= min_count and all(lo <= g <= hi for g in gaps):
            return name, days[-1] + timedelta(days=round(statistics.median(gaps)))
    return None, None
