"""Match payees against a breach list.

The local list (backend/app/data/breaches.json) is fictional and always used. With
BREACH_SOURCE=hibp, recent verified breaches from Have I Been Pwned's public breach list are
added (no API key needed; data CC BY 4.0, credited in the message). If that fetch fails, the
local list is used alone and the reason is logged. The list is loaded once per process.
"""

from __future__ import annotations

import json
import logging
import re
from datetime import date, timedelta
from functools import cache
from pathlib import Path

import httpx
from rapidfuzz import fuzz

from app.config import settings

log = logging.getLogger(__name__)

BREACHES_FILE = Path(__file__).resolve().parents[1] / "data" / "breaches.json"
HIBP_URL = "https://haveibeenpwned.com/api/v3/breaches"
HIBP_MAX_AGE = timedelta(days=730)  # an old breach isn't a reason to replace a card today
NAME_MATCH = 90  # on names without "Ltd"/"Inc": "CloudNest Backup Ltd" matches, "QuickBooks" doesn't


def _hibp_entry(b: dict) -> dict:
    return {
        "id": f"HIBP-{b['Name']}",
        "vendor_canonical_name": b["Title"],
        "domain": b.get("Domain") or "",
        "breach_date": b["BreachDate"],
        "data_types": [d.lower() for d in b.get("DataClasses", [])],
        "source": "Have I Been Pwned",
    }


def hibp_breaches() -> list[dict]:
    """Recent, verified breaches from HIBP; [] (and a logged reason) if it can't be reached."""
    try:
        r = httpx.get(HIBP_URL, headers={"User-Agent": "PayeeGuard-breach-check"}, timeout=10)
        r.raise_for_status()
        rows = r.json()
    except (httpx.HTTPError, ValueError) as exc:
        log.warning("Have I Been Pwned breach list unavailable, using the local list only: %s", exc)
        return []
    cutoff = (date.today() - HIBP_MAX_AGE).isoformat()
    bad = ("IsFabricated", "IsSpamList", "IsRetired", "IsMalware")
    return [
        _hibp_entry(b) for b in rows
        if b.get("IsVerified") and not any(b.get(k) for k in bad) and b.get("BreachDate", "") >= cutoff
    ]


@cache
def _breaches() -> list[dict]:
    local = json.loads(BREACHES_FILE.read_text())
    return local + hibp_breaches() if settings.breach_source == "hibp" else local


def _norm(name: str) -> str:
    return " ".join(re.sub(r"\b(ltd|limited|inc|llc|plc)\b|[^a-z0-9 ]", " ", name.lower()).split())


def _same_vendor(name: str, vendor: str) -> bool:
    """Close names, or a vendor followed by its product ("Adobe" → "Adobe Creative Cloud")."""
    name, vendor = _norm(name), _norm(vendor)
    return fuzz.ratio(name, vendor) >= NAME_MATCH or (len(vendor) >= 4 and name.startswith(vendor + " "))


def find_breach(name: str, domains: list[str]) -> dict | None:
    """The breach entry for this vendor, by known domain or canonical name."""
    for b in _breaches():
        if (b["domain"] and b["domain"] in domains) or _same_vendor(name, b["vendor_canonical_name"]):
            return b
    return None


def breach_message(name: str, b: dict) -> str:
    types = b["data_types"]
    exposed = ", ".join(types[:-1]) + f" and {types[-1]}" if len(types) > 1 else (types[0] if types else "data")
    source = f" Source: {b['source']}." if b.get("source") else ""
    return (
        f"{name} reported a breach on {b['breach_date']} exposing {exposed}. "
        f"Consider replacing the card used with this vendor.{source}"
    )
