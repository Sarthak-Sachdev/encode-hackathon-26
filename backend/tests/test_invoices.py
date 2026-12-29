"""Phase 3: every demo invoice gets the verdict and rules in sample-data/expected.json."""

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
INVOICES = json.loads((SAMPLE / "expected.json").read_text())["invoices"]


@pytest.fixture
def client():
    with TestClient(app) as c:
        c.post("/api/demo/reset")  # loads the demo statement, so the ledger exists
        yield c


def check(client, inv, with_email=True):
    files = {"invoice": (Path(inv["pdf"]).name, (SAMPLE / inv["pdf"]).read_bytes(), "application/pdf")}
    if with_email:
        files["email_file"] = (Path(inv["email"]).name, (SAMPLE / inv["email"]).read_bytes(), "message/rfc822")
    r = client.post("/api/invoices", files=files)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.mark.parametrize("inv", INVOICES, ids=[i["invoice_number"] for i in INVOICES])
def test_expected_verdict_and_rules(client, inv):
    result = check(client, inv)
    rules = sorted(f["rule_id"] for f in result["assessment"]["flags"])
    assert result["assessment"]["verdict"] == inv["expected_verdict"]
    assert rules == sorted(inv["expected_rules"])
    assert result["invoice"]["invoice_number"] == inv["invoice_number"]
    assert result["invoice"]["amount"] == inv["amount"]
    for f in result["assessment"]["flags"]:
        assert f["message"] and f["message"][0].isupper()


def test_fraud_is_caught_from_the_pdf_alone(client):
    fraud = next(i for i in INVOICES if i["expected_verdict"] == "high_risk")
    result = check(client, fraud, with_email=False)
    assert result["assessment"]["verdict"] == "high_risk"
    assert {"BANK_DETAILS_CHANGED", "LOOKALIKE_DOMAIN"} <= {f["rule_id"] for f in result["assessment"]["flags"]}


def test_fraud_messages_explain_what_changed(client):
    fraud = next(i for i in INVOICES if i["expected_verdict"] == "high_risk")
    flags = {f["rule_id"]: f for f in check(client, fraud)["assessment"]["flags"]}
    bank = flags["BANK_DETAILS_CHANGED"]
    assert "6 previous payments to Acme Print Ltd" in bank["message"]
    assert "20-45-77" in bank["message"] and "04-00-75" in bank["message"]
    assert bank["evidence"]["previously"] and bank["evidence"]["this_invoice"]
    assert "acme.co.uk" in flags["LOOKALIKE_DOMAIN"]["message"]
    assert "£1,330.80 today" in flags["URGENCY_LANGUAGE"]["evidence"]["this_invoice"]  # the email's £ survives


def test_matched_supplier_and_masked_storage(client):
    legit = INVOICES[0]
    result = check(client, legit)
    assert result["matched_payee"]["canonical_name"] == "Acme Print Ltd"
    assert result["matched_payee"]["txn_count"] == 6
    body = json.dumps(client.get(f"/api/invoices/{result['invoice']['id']}").json())
    assert "43917265" not in body and "****7265" in body


def test_rechecking_the_same_file_is_not_a_duplicate(client):
    legit = INVOICES[0]
    check(client, legit)
    again = check(client, legit)
    assert again["assessment"]["verdict"] == "safe"
    assert len(client.get("/api/invoices").json()) == 1


def test_invoice_already_paid_on_the_statement_is_a_duplicate(client):
    legit = INVOICES[0]
    first = check(client, legit)
    # The user corrects the invoice number to one already paid in July (REF ACME-2026-031).
    r = client.post(f"/api/invoices/{first['invoice']['id']}/recheck", json={"invoice_number": "ACME-2026-031"})
    flags = {f["rule_id"]: f for f in r.json()["assessment"]["flags"]}
    assert "DUPLICATE_INVOICE" in flags and "6 Jul 2026" in flags["DUPLICATE_INVOICE"]["message"]


def test_freemail_sender_is_flagged(client):
    legit = INVOICES[1]  # Harbour
    files = {
        "invoice": ("h.pdf", (SAMPLE / legit["pdf"]).read_bytes(), "application/pdf"),
    }
    r = client.post("/api/invoices", files=files, data={"email_text": "From: Harbour <harbour.office@gmail.com>\n\nHi"})
    rules = {f["rule_id"] for f in r.json()["assessment"]["flags"]}
    assert "FREEMAIL_SENDER" in rules


def test_reply_to_elsewhere_is_flagged(client):
    legit = INVOICES[1]
    files = {"invoice": ("h.pdf", (SAMPLE / legit["pdf"]).read_bytes(), "application/pdf")}
    email = "From: Harbour <invoices@harbouroffice.co.uk>\nReply-To: payments@harbour-office.net\n\nHi"
    r = client.post("/api/invoices", files=files, data={"email_text": email})
    rules = {f["rule_id"] for f in r.json()["assessment"]["flags"]}
    assert rules & {"LOOKALIKE_DOMAIN", "DOMAIN_MISMATCH"}


def test_mark_as_verified_teaches_the_ledger(client):
    gds = next(i for i in INVOICES if i["supplier"] == "Global Domain Services")
    result = check(client, gds)
    r = client.post(f"/api/invoices/{result['invoice']['id']}/verify")
    assert r.status_code == 200
    payee = r.json()["payee"]
    assert payee["canonical_name"] == "Global Domain Services"
    assert payee["known_domains"] == ["globaldomain-services.net"]
    assert payee["known_bank_accounts"] == [{"sort_code": "23-69-72", "acct_last4": "8822", "source": "verified_invoice"}]
    # Survives a statement re-upload (the ledger rebuild).
    statement = (SAMPLE / "statements/northwind_2026H2.csv").read_bytes()
    client.post("/api/statements", files={"file": ("s.csv", statement, "text/csv")})
    payees = {p["canonical_name"]: p for p in client.get("/api/payees").json()}
    assert payees["Global Domain Services"]["known_domains"] == ["globaldomain-services.net"]


def test_scanned_pdf_is_rejected_politely(client):
    """A page with no text layer (what a scan looks like to pdfplumber)."""
    import io

    from reportlab.pdfgen import canvas

    buf = io.BytesIO()
    c = canvas.Canvas(buf)
    c.rect(100, 100, 200, 200, fill=1)
    c.save()
    r = client.post("/api/invoices", files={"invoice": ("scan.pdf", buf.getvalue(), "application/pdf")})
    assert r.status_code == 400 and "scanned" in r.json()["detail"]


def test_not_a_pdf_is_rejected(client):
    r = client.post("/api/invoices", files={"invoice": ("x.pdf", b"hello", "application/pdf")})
    assert r.status_code == 400 and "PDF" in r.json()["detail"]
