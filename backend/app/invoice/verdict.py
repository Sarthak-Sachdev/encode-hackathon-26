"""Turn flags into a verdict: any high flag → high_risk; otherwise score ≥ 40 → caution; else safe."""

from __future__ import annotations

from app.invoice.risk_rules import Flag

CAUTION_SCORE = 40


def decide(flags: list[Flag]) -> tuple[str, int]:
    score = min(100, sum(f.points for f in flags))
    if any(f.severity == "high" for f in flags):
        return "high_risk", score
    return ("caution" if score >= CAUTION_SCORE else "safe"), score


def summarise(verdict: str, flag_count: int, payee_name: str | None) -> str:
    if verdict == "high_risk":
        who = payee_name or "the supplier"
        return f"Don't pay this invoice yet. It doesn't match how you have paid {who} before: check with them first."
    if verdict == "caution":
        n = flag_count
        return f"Check before paying: {n} thing{'s' if n != 1 else ''} look{'' if n != 1 else 's'} unusual."
    if payee_name:
        return f"Matches your history with {payee_name}. No warning signs found."
    return "No warning signs found. This is a new supplier, so check the details once before paying."
