"""Run every AI step once for real and say whether it used the AI or its fallback.

    make check-llm      (needs ANTHROPIC_API_KEY in .env, or `ant auth login`)

Exits 1 if any step fell back, so a broken key or network shows before a demo.
Uses demo data only; nothing is written to the database.
A drafted email that fails its fact check counts as FALLBACK (the log says why).
"""

from __future__ import annotations

import sys

from app.actions.email_drafter import SIGN_OFF, Draft, _reword
from app.audit.unused import overlap_suggestions
from app.config import REPO_ROOT, settings
from app.invoice.extractor import extract, pdf_text
from app.ledger.normaliser import _ask_llm
from app.llm.client import llm_enabled
from app.main import health_llm

FRAUD_PDF = REPO_ROOT / "sample-data" / "invoices" / "fraud_acme_ACME-2026-038.pdf"
# Real-looking merchant strings that aren't in the seed directory.
MERCHANTS = ["SQ *HARBOUR COFFEE ROASTERS", "PAYPAL *ETSY SELLER", "LINKEDIN PRE 8273641"]
SUBSCRIPTIONS = {"Google Workspace", "Microsoft 365", "Zoom", "Dropbox", "Slack", "Loom", "Vimeo", "Canva",
                 "Adobe Creative Cloud", "Figma"}
CANCEL = Draft(subject="Please cancel our Zoom subscription", body=(
    "Hello Zoom team,\n\nPlease cancel our Zoom subscription for the account registered to {{account_email}}, "
    "from the end of the current billing period. We currently pay £15.99 monthly.\n\n"
    "Please confirm the cancellation in writing and send a final invoice.\n\n" + SIGN_OFF))


def main() -> int:
    print(f"Model: {settings.llm_model} · AI {'enabled' if llm_enabled() else 'DISABLED (LLM_DISABLED=1)'}")
    ping = health_llm()
    fields, extraction = extract(pdf_text(FRAUD_PDF.read_bytes()))
    labels = _ask_llm(MERCHANTS)
    overlaps = overlap_suggestions(SUBSCRIPTIONS)
    reworded, drafting = _reword(CANCEL, ["Zoom", "£15.99"])
    steps = [
        ("Ping", ping["source"], ping["reply"]),
        ("Invoice extraction (fraud Acme PDF)", extraction,
         f"{fields.supplier_name} · {fields.invoice_number} · £{fields.amount}"),
        ("Merchant names (batch)", "llm" if labels else "fallback",
         "; ".join(f"{raw} → {name} ({cat})" for raw, (name, cat) in labels.items()) or "no AI labels"),
        ("Spend Audit overlaps", overlaps["source"], "; ".join(" + ".join(g["tools"]) for g in overlaps["groups"])),
        ("Drafted email wording (fact-checked)", drafting, reworded.subject),
    ]
    for name, source, detail in steps:
        print(f"{'live AI ' if source == 'llm' else 'FALLBACK'} | {name}: {detail}")
    failed = [n for n, s, _ in steps if s != "llm"]
    print("All AI steps ran live." if not failed else f"{len(failed)} step(s) used the fallback: check the log above.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
