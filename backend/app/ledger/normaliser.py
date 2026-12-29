"""Merchant normalisation: raw statement descriptions → (canonical payee name, category).

Cheapest stage first:
  1. seed directory (app/ledger/directory.py), deterministic;
  2. merchant_cache, so the AI is never asked about the same cleaned string twice;
  3. rule clean-up + rapidfuzz grouping of what is left, then ONE batched AI call for the
     group representatives. If the AI is off or fails: the group's most common cleaned
     string, category "other".
"""

from __future__ import annotations

import json
import logging
import re
from collections import Counter
from collections.abc import Iterable
from dataclasses import dataclass
from typing import Literal

from pydantic import BaseModel
from rapidfuzz import fuzz
from sqlmodel import Session, select

from app.ingest.pii_mask import mask_text
from app.ledger.directory import lookup
from app.llm.client import complete_json
from app.models import MerchantCache

log = logging.getLogger(__name__)

Category = Literal["saas", "supplier", "utility", "payroll", "tax", "rent", "income", "other"]
FUZZY_THRESHOLD = 85

_PREFIX = re.compile(r"^(CARD \d{4}|PAYPAL|SQ|FASTER PAYMENT|BACS CREDIT|BACS|DIRECT DEBIT|DD)\b[\s*]*")
# Trailing noise: cities, countries, legal suffixes, web suffixes.
_TRAILING = set(
    "DUBLIN LONDON AMSTERDAM TORONTO BARCELONA MANCHESTER CUMBERNAULD SHIPLEY SAN FRANCISCO NEW YORK "
    "GB UK IE US LTD LIMITED INC PLC LLC SL CO COM SO IO NET DD".split()
)


@dataclass(frozen=True)
class Label:
    canonical_name: str
    category: str
    source: str  # directory / cache / llm / fallback


class _MerchantLabel(BaseModel):
    raw: str
    canonical_name: str
    category: Category


class _MerchantBatch(BaseModel):
    items: list[_MerchantLabel]


def clean(raw: str) -> str:
    """`CARD 4421 PRET A MANGER MANCHESTER` → `PRET A MANGER`."""
    s = re.sub(r"\bREF\b.*$", "", raw.upper())
    while (stripped := _PREFIX.sub("", s).strip(" *")) != s:
        s = stripped
    s = re.sub(r"[*_.,/#]", " ", s)
    tokens = [t for t in s.split() if sum(c.isdigit() for c in t) < 2]  # store numbers, refs, phones
    while len(tokens) > 1 and tokens[-1] in _TRAILING:
        tokens.pop()
    return " ".join(tokens) or raw.upper().strip()


def display_name(cleaned: str) -> str:
    """`TFL TRAVEL CH` → `TFL Travel CH`: short tokens are usually initials."""
    return " ".join(t if len(t) <= 3 and t.isalpha() else t.capitalize() for t in cleaned.split())


def fuzzy_groups(counts: Counter) -> dict[str, str]:
    """Map each cleaned string to its group representative (the most common member)."""
    reps: list[str] = []
    rep_of: dict[str, str] = {}
    for s, _ in counts.most_common():
        rep_of[s] = next((r for r in reps if fuzz.token_set_ratio(s, r) >= FUZZY_THRESHOLD), s)
        if rep_of[s] == s:
            reps.append(s)
    return rep_of


_SYSTEM = "You normalise merchant names on a UK small business's bank statement."
_PROMPT = """For each string below (a cleaned bank statement description), give:
- canonical_name: the merchant's usual brand or business name, as a person would write it
- category: one of saas, supplier, utility, payroll, tax, rent, income, other
Return one item per string, with `raw` copied exactly from the input.

STRINGS:
"""


def _ask_llm(reps: list[str]) -> dict[str, tuple[str, str]]:
    masked = {mask_text(r): r for r in reps}
    result, source = complete_json(
        _PROMPT + json.dumps(sorted(masked)),
        _MerchantBatch,
        fallback=lambda: _MerchantBatch(items=[]),
        system=_SYSTEM,
    )
    if source != "llm":
        return {}
    out = {}
    for item in result.items:
        rep = masked.get(item.raw)
        if rep and item.canonical_name.strip():
            out[rep] = (item.canonical_name.strip(), item.category)
    if len(out) < len(reps):
        log.warning("AI labelled %d of %d merchant strings; the rest use the fallback", len(out), len(reps))
    return out


def normalise(raws: Iterable[str], session: Session) -> dict[str, Label]:
    """Label every distinct raw description. New AI labels are added to the session (caller commits)."""
    raws = list(raws)
    labels: dict[str, Label] = {}
    pending: dict[str, str] = {}  # raw -> cleaned
    for raw in dict.fromkeys(raws):
        cleaned = clean(raw)
        hit = lookup(re.sub(r"\s+", " ", raw.upper()))
        if hit:
            name, category = hit
            labels[raw] = Label(name or display_name(cleaned), category, "directory")
        else:
            pending[raw] = cleaned
    if not pending:
        return labels

    cached = {
        c.cleaned: c
        for c in session.exec(select(MerchantCache).where(MerchantCache.cleaned.in_(set(pending.values()))))
    }
    for raw, cleaned in list(pending.items()):
        if cleaned in cached:
            labels[raw] = Label(cached[cleaned].canonical_name, cached[cleaned].category, "cache")
            del pending[raw]
    if not pending:
        return labels

    rep_of = fuzzy_groups(Counter(pending[r] for r in raws if r in pending))
    ai = _ask_llm(sorted(set(rep_of.values())))
    for raw, cleaned in pending.items():
        rep = rep_of[cleaned]
        if rep in ai:
            name, category = ai[rep]
            labels[raw] = Label(name, category, "llm")
            session.merge(MerchantCache(cleaned=cleaned, canonical_name=name, category=category))
        else:
            labels[raw] = Label(display_name(rep), "other", "fallback")
    return labels
