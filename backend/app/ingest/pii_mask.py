"""Mask account numbers before they are stored or sent to the AI: keep the last 4 digits only."""

from __future__ import annotations

import re

_IBAN = re.compile(r"\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b")
_LONG_NUMBER = re.compile(r"\b\d[\d ]{5,}\d\b")  # 7+ digits, spaces allowed: account/card numbers


def mask_account(account: str | None) -> str | None:
    digits = re.sub(r"\D", "", account or "")
    return f"****{digits[-4:]}" if digits else None


def mask_text(text: str) -> str:
    text = _IBAN.sub(lambda m: f"****{m.group()[-4:]}", text)
    return _LONG_NUMBER.sub(lambda m: mask_account(m.group()) or "", text)
