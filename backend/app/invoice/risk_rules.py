"""The 8 fraud rules. Each is a pure function of a `Context` that returns a `Flag` or None.

The AI never decides a verdict: these rules do, so every flag is explainable and repeatable.
Messages are written for a non-technical business owner.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import date

from rapidfuzz.distance import Levenshtein

from app.config import settings
from app.models import Invoice, Payee, Transaction

POINTS = {"high": 60, "medium": 40, "low": 15}


@dataclass
class Flag:
    rule_id: str
    severity: str  # low / medium / high
    message: str
    # {"previously": "...", "this_invoice": "..."} for the side-by-side view
    evidence: dict = field(default_factory=dict)

    @property
    def points(self) -> int:
        return POINTS[self.severity]

    def to_dict(self) -> dict:
        return {"rule_id": self.rule_id, "severity": self.severity, "points": self.points,
                "message": self.message, "evidence": self.evidence}


@dataclass
class Context:
    invoice: Invoice
    payee: Payee | None  # the matched supplier, if any
    payees: list[Payee]  # the whole ledger
    text: str  # invoice text + email subject and body (account numbers masked)
    transactions: list[Transaction]  # statement history, for already-paid invoices
    other_invoices: list[Invoice]  # previously checked invoices


def money(x: float) -> str:
    return f"£{x:,.2f}"


def nice_date(d: date) -> str:
    return f"{d.day} {d:%b %Y}"


def _account(sort_code: str | None, last4: str | None) -> str:
    return f"sort code {sort_code}, account ****{last4}"


# ---------- Look-alike domains ----------

_SUFFIXES = sorted(
    ["co.uk", "org.uk", "ltd.uk", "plc.uk", "me.uk", "ac.uk", "gov.uk", "com", "net", "org", "co", "uk",
     "io", "biz", "info", "eu", "de", "fr", "ie", "us", "studio", "online", "site", "xyz", "app", "dev"],
    key=len, reverse=True,
)
# Characters that look alike: Cyrillic letters, and digits standing in for letters.
_HOMOGLYPHS = str.maketrans({"а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x", "у": "y", "і": "i",
                             "ј": "j", "ѕ": "s", "ԁ": "d", "ӏ": "l", "0": "o", "1": "l", "3": "e", "5": "s"})


def _label(domain: str) -> str:
    """The name part of a domain: `mail.acme-prints.co.uk` → `acme-prints`."""
    d = domain.lower().strip().rstrip(".")
    if "xn--" in d:
        try:
            d = d.encode().decode("idna")
        except UnicodeError:
            pass
    for suffix in _SUFFIXES:
        if d.endswith("." + suffix):
            d = d[: -len(suffix) - 1]
            break
    return d.rsplit(".", 1)[-1]


def _skeleton(label: str) -> str:
    return label.translate(_HOMOGLYPHS).replace("rn", "m").replace("vv", "w")


def is_lookalike(candidate: str, known: list[str]) -> str | None:
    """Return the known domain that `candidate` imitates, or None (also None if it IS a known domain)."""
    if not candidate or candidate.lower() in known:
        return None
    c = _skeleton(_label(candidate))
    for k in known:
        kn = _skeleton(_label(k))
        if len(kn) < 3:
            continue
        if c == kn:  # TLD swap or homoglyphs: acme.com, acrne.co.uk
            return k
        if len(kn) >= 4 and Levenshtein.distance(c, kn) <= 2:  # a typo or two: acmee.co.uk
            return k
        if kn in c.split("-") or (len(kn) >= 4 and c.replace("-", "").startswith(kn.replace("-", ""))):
            return k  # the brand plus extra words: acme-prints.co.uk, acmeprint.co.uk
    return None


def _owners(payees: list[Payee]) -> dict[str, Payee]:
    return {d: p for p in payees for d in (p.known_domains or [])}


def lookalike_domain(ctx: Context) -> Flag | None:
    owners = _owners(ctx.payees)
    inv = ctx.invoice
    reply_domain = inv.reply_to.rsplit("@", 1)[-1] if inv.reply_to and "@" in inv.reply_to else None
    for role, domain in (("comes from", inv.sender_domain), ("asks for replies to", reply_domain)):
        real = is_lookalike(domain or "", list(owners))
        if real:
            return Flag("LOOKALIKE_DOMAIN", "high",
                        f"This invoice {role} {domain}, which imitates {real}, the real email domain of "
                        f"{owners[real].canonical_name}. It is a different website, so it may not be them.",
                        {"previously": real, "this_invoice": domain})
    return None


def domain_mismatch(ctx: Context) -> Flag | None:
    inv, owners = ctx.invoice, _owners(ctx.payees)
    sender = inv.sender_domain
    p = ctx.payee
    if p and p.known_domains and sender and sender not in p.known_domains and not is_lookalike(sender, list(owners)):
        return Flag("DOMAIN_MISMATCH", "medium",
                    f"{p.canonical_name} usually emails from {', '.join(p.known_domains)}, "
                    f"but this invoice comes from {sender}.",
                    {"previously": ", ".join(p.known_domains), "this_invoice": sender})
    reply = inv.reply_to.rsplit("@", 1)[-1] if inv.reply_to and "@" in inv.reply_to else None
    if reply and sender and reply != sender and reply not in owners and not is_lookalike(reply, list(owners)):
        return Flag("DOMAIN_MISMATCH", "medium",
                    f"Replies to this email go to {reply}, not to the sender's own domain {sender}. "
                    "Fraudsters do this to intercept your answer.",
                    {"previously": sender, "this_invoice": f"Reply-To: {reply}"})
    return None


# ---------- Bank details and amounts ----------

def bank_details_changed(ctx: Context) -> Flag | None:
    p, inv = ctx.payee, ctx.invoice
    if not p or not p.known_bank_accounts or not inv.bank_sort_code or not inv.bank_account_masked:
        return None
    last4 = inv.bank_account_masked[-4:]
    if any(a["sort_code"] == inv.bank_sort_code and a["acct_last4"] == last4 for a in p.known_bank_accounts):
        return None
    prev = p.known_bank_accounts[0]
    history = (f"the {p.txn_count} previous payments to {p.canonical_name}" if p.txn_count
               else f"the bank details you verified for {p.canonical_name}")
    return Flag("BANK_DETAILS_CHANGED", "high",
                f"Bank details differ from {history} (previously sort code {prev['sort_code']}, "
                f"now {inv.bank_sort_code}). Call {p.canonical_name} on a number you already have before paying.",
                {"previously": "; ".join(_account(a["sort_code"], a["acct_last4"]) for a in p.known_bank_accounts),
                 "this_invoice": _account(inv.bank_sort_code, last4)})


def new_payee_high_value(ctx: Context) -> Flag | None:
    inv = ctx.invoice
    limit = settings.new_payee_threshold
    if ctx.payee or inv.amount is None or inv.amount <= limit:
        return None
    name = inv.supplier_name or "This supplier"
    return Flag("NEW_PAYEE_HIGH_VALUE", "medium",
                f"{name} has never been paid from this account, and the invoice is for {money(inv.amount)} "
                f"(over your {money(limit)} limit for new suppliers).",
                {"previously": "No payments in your history", "this_invoice": money(inv.amount)})


def amount_anomaly(ctx: Context) -> Flag | None:
    p, inv = ctx.payee, ctx.invoice
    if not p or inv.amount is None or not p.typical_amount or p.txn_count < 3:
        return None
    typical, spread = p.typical_amount, p.amount_stddev or 0.0
    # 3 standard deviations, but never less than 10% (a fixed monthly fee has no spread), capped at 2x.
    limit = min(typical + max(3 * spread, 0.1 * typical), 2 * typical)
    if inv.amount <= limit:
        return None
    return Flag("AMOUNT_ANOMALY", "medium",
                f"This invoice is for {money(inv.amount)}, much more than you usually pay {p.canonical_name} "
                f"(typically {money(typical)} across {p.txn_count} payments).",
                {"previously": f"typically {money(typical)}", "this_invoice": money(inv.amount)})


# ---------- Wording, duplicates, sender ----------

_URGENCY = [
    r"\burgent(?:ly)?\b", r"\bimmediate(?:ly)?\b", r"\bfinal notice\b", r"\bwithin 24 hours\b",
    # Within one sentence: "." only ends a sentence when a space follows (so £1,330.80 doesn't).
    r"\bpa(?:y|id|yment)\b(?:(?!\.\s)[^\n]){0,60}?\btoday\b", r"\btoday\b(?:(?!\.\s)[^\n]){0,30}?\bpa(?:y|id)\b",
    r"\b(?:changed|new|updated) bank(?:s| details)?\b", r"\bnew account\b", r"\bbank details have changed\b",
    r"\bdo not call\b", r"\breply by email only\b", r"\bphone lines? (?:are|is) down\b",
    r"\b(?:under|following an) audit\b", r"\bavoid (?:suspension|a late payment charge)\b",
]


def urgency_phrases(text: str) -> list[str]:
    text = re.sub(r"\s+", " ", text)  # PDF text wraps mid-sentence
    found: list[str] = []
    for pattern in _URGENCY:
        for m in re.finditer(pattern, text, re.I):
            phrase = m.group(0).strip()
            if phrase.lower() not in (f.lower() for f in found):
                found.append(phrase)
    return found


def urgency_language(ctx: Context) -> Flag | None:
    phrases = urgency_phrases(ctx.text)
    if not phrases:
        return None
    quoted = ", ".join(f'"{p}"' for p in sorted(phrases, key=len)[:4])  # the short, punchy ones
    return Flag("URGENCY_LANGUAGE", "medium",
                f"The wording pushes you to pay fast or skip checks: {quoted}. "
                "Fraudsters use pressure like this so you pay before checking.",
                {"this_invoice": "; ".join(phrases)})


def duplicate_invoice(ctx: Context) -> Flag | None:
    inv = ctx.invoice
    if inv.invoice_number:
        ref = re.compile(rf"\b{re.escape(inv.invoice_number)}\b", re.I)
        paid = next((t for t in ctx.transactions if t.direction == "out" and ref.search(t.raw_description)), None)
        if paid:
            return Flag("DUPLICATE_INVOICE", "medium",
                        f"Invoice {inv.invoice_number} looks already paid: {money(paid.amount)} "
                        f"on {nice_date(paid.date)}.",
                        {"previously": f"Paid {nice_date(paid.date)}: {paid.raw_description}",
                         "this_invoice": inv.invoice_number})
        same = next((o for o in ctx.other_invoices if o.invoice_number == inv.invoice_number), None)
        if same:
            return Flag("DUPLICATE_INVOICE", "medium",
                        f"Invoice number {inv.invoice_number} was already checked on "
                        f"{nice_date(same.uploaded_at.date())}"
                        f"{f' for {money(same.amount)}' if same.amount is not None else ''}, with different details.",
                        {"previously": f"{inv.invoice_number}, {money(same.amount or 0)}",
                         "this_invoice": f"{inv.invoice_number}, {money(inv.amount or 0)}"})
    if inv.matched_payee_id and inv.amount is not None and inv.issue_date:
        for o in ctx.other_invoices:
            if (o.matched_payee_id == inv.matched_payee_id and o.amount == inv.amount and o.issue_date
                    and abs((o.issue_date - inv.issue_date).days) <= 30):
                return Flag("DUPLICATE_INVOICE", "low",
                            f"You checked another invoice from this supplier for the same amount "
                            f"({money(inv.amount)}) within 30 days ({o.invoice_number}).",
                            {"previously": o.invoice_number or "", "this_invoice": inv.invoice_number or ""})
    return None


FREEMAIL = {"gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "hotmail.co.uk", "live.com",
            "live.co.uk", "yahoo.com", "yahoo.co.uk", "icloud.com", "me.com", "aol.com", "protonmail.com",
            "proton.me", "gmx.com", "mail.com", "btinternet.com"}


def freemail_sender(ctx: Context) -> Flag | None:
    inv = ctx.invoice
    if inv.sender_domain not in FREEMAIL:
        return None
    return Flag("FREEMAIL_SENDER", "low",
                f"Sent from a personal email address ({inv.sender_email}), not a company domain.",
                {"this_invoice": inv.sender_email or ""})


RULES = [bank_details_changed, lookalike_domain, domain_mismatch, new_payee_high_value,
         amount_anomaly, urgency_language, duplicate_invoice, freemail_sender]


def run_rules(ctx: Context) -> list[Flag]:
    return [f for rule in RULES if (f := rule(ctx))]
