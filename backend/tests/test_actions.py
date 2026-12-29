"""Phase 5: drafted emails. The app drafts, the human sends."""

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.actions import email_drafter
from app.main import app

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
INVOICES = {i["invoice_number"]: i for i in json.loads((SAMPLE / "expected.json").read_text())["invoices"]}
SUPPLIER_EMAILS = {s["email"] for s in json.loads((SAMPLE / "suppliers.json").read_text())}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        c.post("/api/demo/reset")
        ids = {}
        for number, inv in INVOICES.items():
            files = {
                "invoice": (Path(inv["pdf"]).name, (SAMPLE / inv["pdf"]).read_bytes(), "application/pdf"),
                "email_file": (Path(inv["email"]).name, (SAMPLE / inv["email"]).read_bytes(), "message/rfc822"),
            }
            ids[number] = c.post("/api/invoices", files=files).json()["invoice"]["id"]
        c.invoice_ids = ids
        c.payee_ids = {s["name"]: s["payee_id"] for s in c.get("/api/audit/subscriptions").json()["subscriptions"]}
        yield c


def draft(client, **body) -> dict:
    r = client.post("/api/actions/draft", json=body)
    assert r.status_code == 200, r.text
    return r.json()


def verify(client, number: str) -> dict:
    return draft(client, type="verify_supplier", invoice_id=client.invoice_ids[number])


# --- verify_supplier -------------------------------------------------------------------------

def test_verify_fraud_goes_to_the_known_supplier_not_the_sender(client):
    d = verify(client, "ACME-2026-038")
    assert d["to"] == "accounts@acme.co.uk"  # from the business's own supplier records
    assert "acme-prints" not in d["to"]
    assert "acme-prints.co.uk" in d["blocked_domains"]
    assert "not the address on the invoice" in d["to_note"]
    assert "ACME-2026-038" in d["subject"] + d["body"]
    assert "£1,330.80" in d["body"]
    assert "bank details" in d["body"]
    assert d["source"] == "fallback"


def test_verify_checklist_uses_the_phone_number_from_your_records(client):
    checklist = " ".join(verify(client, "ACME-2026-038")["checklist"])
    assert "0161 496 0321" in checklist
    assert "Do not pay" in checklist
    assert "Report Fraud" in checklist


@pytest.mark.parametrize("number", list(INVOICES))
def test_verify_never_addresses_the_invoice_sender(client, number):
    d = verify(client, number)
    sender = INVOICES[number]["sender_domain"]
    assert d["to"] is None or d["to"] in SUPPLIER_EMAILS
    if number == "ACME-2026-038" or d["to"] is None:
        assert sender not in (d["to"] or "")


def test_verify_unknown_supplier_has_no_address_and_says_why(client):
    d = verify(client, "GDS-77120")
    assert d["to"] is None
    assert "no contact" in d["to_note"].lower()
    assert "globaldomain-services.net" in d["blocked_domains"]
    assert "GDS-77120" in d["body"] and "£1,450.00" in d["body"]


def test_verify_body_follows_the_flags(client):
    lumen = verify(client, "LP-096")["body"]
    assert "higher than we usually pay" in lumen
    assert "bank details" not in lumen


def test_drafts_are_stored(client):
    verify(client, "ACME-2026-038")
    history = client.get("/api/actions").json()
    assert history[0]["type"] == "verify_supplier"
    assert history[0]["to"] == "accounts@acme.co.uk"


# --- cancel_subscription and gdpr_delete -----------------------------------------------------

def test_cancel_subscription(client):
    d = draft(client, type="cancel_subscription", payee_id=client.payee_ids["Zoom"])
    assert "Zoom" in d["subject"]
    assert "{{your_name}}" in d["body"] and "{{account_email}}" in d["body"]
    assert "confirm" in d["body"] and "final invoice" in d["body"]
    assert d["to"] is None
    assert any("billing settings" in c for c in d["checklist"])


def test_gdpr_delete_for_a_breached_vendor(client):
    d = draft(client, type="gdpr_delete", payee_id=client.payee_ids["PixelVault Stock"])
    assert "Article 17" in d["subject"] + d["body"]
    assert "email addresses, billing addresses and card last 4" in d["body"]
    assert "2026-09-14" in d["body"] or "14 Sep 2026" in d["body"]
    assert "one month" in d["body"]
    assert any("not legal advice" in n for n in d["notes"])
    assert any("replacing the card" in c and "card last 4" in c for c in d["checklist"])


def test_gdpr_delete_without_a_breach_lists_generic_data(client):
    d = draft(client, type="gdpr_delete", payee_id=client.payee_ids["Zoom"])
    assert "breach" not in d["body"].lower()
    assert "billing" in d["body"]


def test_bad_requests(client):
    assert client.post("/api/actions/draft", json={"type": "verify_supplier"}).status_code == 400
    assert client.post("/api/actions/draft", json={"type": "cancel_subscription", "payee_id": 99999}).status_code == 404
    assert client.post("/api/actions/draft", json={"type": "send_money", "payee_id": 1}).status_code == 422


# --- the AI only rewords: a failed fact check falls back to the template ---------------------

def fake_ai(monkeypatch, make):
    """Make the AI 'answer' with make(template) instead of calling Claude."""
    def complete_json(prompt, schema, fallback, **_):
        return make(fallback()), "llm"
    monkeypatch.setattr(email_drafter, "complete_json", complete_json)


def test_ai_wording_is_used_when_the_facts_check_out(client, monkeypatch):
    fake_ai(monkeypatch, lambda t: t.model_copy(update={"body": "Hi,\n\n" + t.body}))
    d = verify(client, "ACME-2026-038")
    assert d["source"] == "llm" and d["body"].startswith("Hi,")
    assert d["to"] == "accounts@acme.co.uk"  # the AI never chooses the address


@pytest.mark.parametrize("break_it", [
    lambda b: b.replace("ACME-2026-038", "the invoice"),         # dropped the invoice number
    lambda b: b.replace("£1,330.80", "£1,300"),                   # changed the amount
    lambda b: b + "\nOr email us at help@acme-prints.co.uk.",     # invented an address
    lambda b: b.replace("{{your_name}}", "Sam"),                  # filled in a placeholder
    lambda b: b.replace("30 Dec 2026", "31 December 2026"),       # changed a date
    lambda b: b + "\nCall us on 0161 496 9999.",                  # invented a phone number
    lambda b: b + "\nSee www.acme-help.com.",                     # invented a link
])
def test_ai_draft_that_fails_the_fact_check_falls_back(client, monkeypatch, break_it):
    fake_ai(monkeypatch, lambda t: t.model_copy(update={"body": break_it(t.body)}))
    d = verify(client, "ACME-2026-038")
    assert d["source"] == "fallback"
    assert "ACME-2026-038" in d["body"] and "£1,330.80" in d["body"]
