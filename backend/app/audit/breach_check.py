"""Match payees against the breach list (backend/app/data/breaches.json, fictional entries)."""

from __future__ import annotations

import json
import re
from functools import cache
from pathlib import Path

from rapidfuzz import fuzz

BREACHES_FILE = Path(__file__).resolve().parents[1] / "data" / "breaches.json"
NAME_MATCH = 90  # on names without "Ltd"/"Inc": "CloudNest Backup Ltd" matches, "QuickBooks" doesn't


@cache
def _breaches() -> list[dict]:
    return json.loads(BREACHES_FILE.read_text())


def _norm(name: str) -> str:
    return " ".join(re.sub(r"\b(ltd|limited|inc|llc|plc)\b|[^a-z0-9 ]", " ", name.lower()).split())


def find_breach(name: str, domains: list[str]) -> dict | None:
    """The breach entry for this vendor, by known domain or close canonical-name match."""
    for b in _breaches():
        if b["domain"] in domains or fuzz.ratio(_norm(name), _norm(b["vendor_canonical_name"])) >= NAME_MATCH:
            return b
    return None


def breach_message(name: str, b: dict) -> str:
    types = b["data_types"]
    exposed = ", ".join(types[:-1]) + f" and {types[-1]}" if len(types) > 1 else types[0]
    return (
        f"{name} reported a breach on {b['breach_date']} exposing {exposed}. "
        "Consider replacing the card used with this vendor."
    )
