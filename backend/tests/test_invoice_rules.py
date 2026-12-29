"""Phase 3.4: unit tests for the risk rules and the verdict."""

import pytest

from app.invoice.extractor import extract_fields
from app.invoice.risk_rules import Flag, is_lookalike, urgency_phrases
from app.invoice.verdict import decide

KNOWN = ["acme.co.uk", "harbouroffice.co.uk", "kestrel-it.co.uk", "bluefern.studio", "lumenphoto.co.uk"]


@pytest.mark.parametrize(
    "candidate",
    [
        "acme-prints.co.uk",  # brand plus a word (the demo fraud)
        "acme.com",  # TLD swap
        "acme.co",
        "acme-co.uk",  # hyphen trick
        "acrne.co.uk",  # rn looks like m
        "acmee.co.uk",  # one typo
        "аcme.co.uk",  # Cyrillic а
        "harb0uroffice.co.uk",  # zero for o
        "acmeprint.co.uk",
        "kestrel-it-support.com",
    ],
)
def test_lookalike_domains_are_caught(candidate):
    assert is_lookalike(candidate, KNOWN)


@pytest.mark.parametrize(
    "candidate",
    ["acme.co.uk", "kestrel-it.co.uk", "globaldomain-services.net", "gmail.com", "northwindstudio.co.uk", "bt.com"],
)
def test_genuine_or_unrelated_domains_are_not_lookalikes(candidate):
    assert not is_lookalike(candidate, KNOWN)


def test_urgency_phrases():
    assert urgency_phrases("URGENT: please pay today, we have changed banks")
    assert urgency_phrases("FINAL NOTICE - payment required within 24 hours")
    assert urgency_phrases("Please reply by email only as our phone lines are down")
    assert "pay invoice ACME-2026-038 for £1,330.80 today" in urgency_phrases(
        "Please pay invoice ACME-2026-038 for £1,330.80 today to the new account")
    assert urgency_phrases("pay to the NEW\naccount shown above today") == ["pay to the NEW account shown above today",
                                                                         "NEW account"]
    assert not urgency_phrases("Payment terms: 30 days. Thank you for your business.")
    assert not urgency_phrases("Attached is KIT-2026-013 for this month's support, £450.00.")


def _flag(severity):
    return Flag(rule_id="X", severity=severity, message="m", evidence={})


def test_verdict_thresholds():
    assert decide([])[0] == "safe"
    assert decide([_flag("low")])[0] == "safe"
    assert decide([_flag("low"), _flag("low")])[0] == "safe"  # 30 < 40
    assert decide([_flag("medium")])[0] == "caution"
    assert decide([_flag("high")])[0] == "high_risk"
    assert decide([_flag("high")] * 3)[1] == 100  # capped


def test_regex_extraction_of_the_fraud_invoice():
    from pathlib import Path

    import pdfplumber

    pdf = Path(__file__).resolve().parents[2] / "sample-data/invoices/fraud_acme_ACME-2026-038.pdf"
    fields = extract_fields(pdfplumber.open(pdf).pages[0].extract_text())
    assert fields.supplier_name == "Acme Print Ltd"
    assert fields.invoice_number == "ACME-2026-038"
    assert fields.amount == 1330.80
    assert fields.supplier_email == "accounts@acme-prints.co.uk"
    assert fields.bank.sort_code == "04-00-75" and fields.bank.account_number == "29384756"
    assert str(fields.issue_date) == "2026-12-30" and str(fields.due_date) == "2026-12-30"


def test_ai_extraction_sees_masked_text_and_regex_keeps_bank_details(monkeypatch):
    from pathlib import Path

    import pdfplumber

    from app.invoice import extractor

    pdf = Path(__file__).resolve().parents[2] / "sample-data/invoices/fraud_acme_ACME-2026-038.pdf"
    text = pdfplumber.open(pdf).pages[0].extract_text()
    prompts = []

    def fake(prompt, schema, fallback, **kw):
        prompts.append(prompt)
        return schema(supplier_name="Acme Print Ltd", invoice_number="ACME-2026-038", amount=1330.8,
                      bank={"sort_code": "04-00-75", "account_number": "****4756"}), "llm"

    monkeypatch.setattr(extractor, "complete_json", fake)
    fields, source = extractor.extract(text)
    assert source == "llm" and "29384756" not in prompts[0]
    assert fields.bank.account_number == "29384756"  # from the regex, in memory only
    assert fields.supplier_email == "accounts@acme-prints.co.uk"  # gap filled by the regex
