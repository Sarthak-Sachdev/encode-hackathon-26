"""Seed merchant directory: the cheapest normalisation stage, checked before fuzzy matching or AI.

Well-known billers plus the fictional demo merchants (PixelVault, CloudNest). In a real product
this is a maintained merchant database; here it doubles as the "pre-warmed cache" the plan asks
for, so the offline demo still categorises subscriptions correctly. Everything not listed goes
to fuzzy grouping and the AI.

Order matters: the first match wins, so AWS is listed before Amazon Marketplace (they must never merge).
A canonical name of None means "only the category is known": the name comes from the cleaned string.
"""

from __future__ import annotations

import re

DIRECTORY: list[tuple[str, str | None, str]] = [
    (r"\bAWS\b|AMAZON WEB SERVICES", "AWS", "saas"),
    (r"\bAMZN\b|AMAZON MARKETPLACE|AMAZON\.CO\.UK", "Amazon Marketplace", "other"),
    (r"NOTION", "Notion", "saas"),
    (r"\bADOBE\b", "Adobe Creative Cloud", "saas"),
    (r"\bSLACK\b", "Slack", "saas"),
    (r"\bFIGMA\b", "Figma", "saas"),
    (r"GSUITE|GOOGLE ?\*? ?WORKSPACE", "Google Workspace", "saas"),
    (r"MICROSOFT|\bMSFT\b", "Microsoft 365", "saas"),
    (r"1PASSWORD|AGILEBITS", "1Password", "saas"),
    (r"\bZOOM\b", "Zoom", "saas"),
    (r"DROPBOX", "Dropbox", "saas"),
    (r"\bCANVA\b", "Canva", "saas"),
    (r"\bMIRO\b", "Miro", "saas"),
    (r"GITHUB", "GitHub", "saas"),
    (r"CLOUDNEST", "CloudNest Backup", "saas"),
    (r"PIXELVAULT", "PixelVault Stock", "saas"),
    (r"CALENDLY", "Calendly", "saas"),
    (r"GRAMMARLY", "Grammarly", "saas"),
    (r"\bLOOM\b", "Loom", "saas"),
    (r"MAILCHIMP", "Mailchimp", "saas"),
    (r"\bXERO\b", "Xero", "saas"),
    (r"TYPEFORM", "Typeform", "saas"),
    (r"VIMEO", "Vimeo", "saas"),
    (r"SHUTTERSTOCK", "Shutterstock", "saas"),
    (r"^BT GROUP|\bBT BUSINESS\b", "BT Business Broadband", "utility"),
    (r"BRITISH GAS", "British Gas Business", "utility"),
    (r"\bHMRC\b", "HMRC", "tax"),
    (r"PAYROLL|SALARIES", "Payroll", "payroll"),
    (r"^RENT\b", None, "rent"),
]
_COMPILED = [(re.compile(p), name, cat) for p, name, cat in DIRECTORY]


def lookup(normalised: str) -> tuple[str | None, str] | None:
    """`normalised` is the upper-cased description. Returns (canonical_name or None, category)."""
    for pattern, name, category in _COMPILED:
        if pattern.search(normalised):
            return name, category
    return None
