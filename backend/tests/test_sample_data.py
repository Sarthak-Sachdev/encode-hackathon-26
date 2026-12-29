"""Sanity checks that the Phase 1 demo data matches its own ground truth."""

import csv
import json
from pathlib import Path

import pdfplumber

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
EXPECTED = json.loads((SAMPLE / "expected.json").read_text())


def test_statement_parses_and_covers_six_months():
    rows = list(csv.DictReader((SAMPLE / EXPECTED["statement"]["file"]).open()))
    assert len(rows) > 200
    months = {r["Date"][3:] for r in rows}
    assert len(months) == 6
    assert all(float(r["Balance"]) > 0 for r in rows), "demo account should never go overdrawn"


def test_every_subscription_appears_each_month():
    text = (SAMPLE / EXPECTED["statement"]["file"]).read_text()
    assert EXPECTED["statement"]["subscription_count"] == 23
    for variants in EXPECTED["statement"]["merchant_groups"].values():
        for v in variants:
            assert v in text


def test_invoices_are_text_pdfs_with_expected_fields():
    for inv in EXPECTED["invoices"]:
        text = pdfplumber.open(SAMPLE / inv["pdf"]).pages[0].extract_text()
        assert inv["invoice_number"] in text
        assert f"£{inv['amount']:,.2f}" in text
        email = (SAMPLE / inv["email"]).read_text()
        assert inv["sender_domain"] in email


def test_fraud_invoice_uses_new_bank_details():
    suppliers = {s["name"]: s for s in json.loads((SAMPLE / "suppliers.json").read_text())}
    acme = suppliers["Acme Print Ltd"]
    fraud = next(i for i in EXPECTED["invoices"] if i["expected_verdict"] == "high_risk")
    text = pdfplumber.open(SAMPLE / fraud["pdf"]).pages[0].extract_text()
    assert acme["sort_code"] not in text and acme["account"] not in text
    assert fraud["sender_domain"] != acme["domain"]
