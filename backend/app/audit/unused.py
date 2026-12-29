"""Rules for "likely unused". There is no usage data, so these are suggestions the user confirms."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel

from app.ledger.recurring import TRIAL_MAX
from app.llm.client import complete_json

# A standalone tool whose main job is already included in a suite the business pays for:
# tool -> (suite, the suite's feature). A starter table; in the product it would be maintained,
# like the merchant directory. Suite-vs-suite overlaps (Google Workspace and Microsoft 365) are
# left to the AI suggestions and the user: a rule can't tell which suite is the one in use.
SUITE_OVERLAPS: dict[str, list[tuple[str, str]]] = {
    "Zoom": [("Google Workspace", "Google Meet")],
    "Dropbox": [("Google Workspace", "Google Drive")],
    "Box": [("Google Workspace", "Google Drive")],
    "Webex": [("Google Workspace", "Google Meet")],
    "GoTo Meeting": [("Google Workspace", "Google Meet")],
}


def suite_overlap(name: str, subscriptions: set[str]) -> tuple[str, str] | None:
    """(suite, feature) if a suite we pay for already does this tool's job."""
    for suite, feature in SUITE_OVERLAPS.get(name, []):
        if suite in subscriptions:
            return suite, feature
    return None


def trial_date(dates: list[date], amounts: list[float]) -> date | None:
    """The date of a £1 trial charge that was followed by full-price charges, if there was one."""
    charges = sorted(zip(dates, amounts))
    if len(charges) > 1 and charges[0][1] <= TRIAL_MAX and any(a > TRIAL_MAX for _, a in charges[1:]):
        return charges[0][0]
    return None


class OverlapGroup(BaseModel):
    tools: list[str]
    reason: str


class OverlapGroups(BaseModel):
    groups: list[OverlapGroup]


def rule_groups(subscriptions: set[str]) -> list[OverlapGroup]:
    """The rule table's overlaps, one group per suite."""
    by_suite: dict[str, list[tuple[str, str]]] = {}
    for name in sorted(subscriptions):
        if hit := suite_overlap(name, subscriptions):
            by_suite.setdefault(hit[0], []).append((name, hit[1]))
    return [
        OverlapGroup(
            tools=[suite, *(n for n, _ in tools)],
            reason=f"{suite} already includes " + " and ".join(f"{f} ({n})" for n, f in tools) + ".",
        )
        for suite, tools in by_suite.items()
    ]


_ai_cache: dict[tuple[str, ...], list[OverlapGroup]] = {}  # only AI answers: a fallback is retried next time


def _ai_groups(names: tuple[str, ...]) -> list[OverlapGroup] | None:
    if names not in _ai_cache:
        result, source = complete_json(
            "These are the software subscriptions a small UK design studio pays for:\n"
            + "\n".join(f"- {n}" for n in names)
            + "\n\nGroup the tools whose main job overlaps (e.g. two video-call tools), with a one-line "
            "reason each. Only use names from the list. Leave out tools with no overlap.",
            OverlapGroups,
            fallback=lambda: OverlapGroups(groups=[]),
        )
        if source != "llm":
            return None
        _ai_cache[names] = result.groups
    return _ai_cache[names]


def overlap_suggestions(subscriptions: set[str]) -> dict:
    """AI-suggested overlap groups. Suggestions only: the rules above decide "likely unused".
    Falls back to the rule table's groups when the AI is off or fails."""
    groups = _ai_groups(tuple(sorted(subscriptions))) if subscriptions else None
    if groups:
        kept = [OverlapGroup(tools=[t for t in g.tools if t in subscriptions], reason=g.reason) for g in groups]
        kept = [g for g in kept if len(g.tools) >= 2]
        if kept:
            return {"source": "llm", "groups": [g.model_dump() for g in kept]}
    return {"source": "fallback", "groups": [g.model_dump() for g in rule_groups(subscriptions)]}
