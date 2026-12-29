"""Phase 6.3 edge cases: what a judge (or a real user) might throw at the app."""

import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
HEADER = b"Date,Description,Amount,Balance,Counterparty Sort Code,Counterparty Account\n"


@pytest.fixture
def client():
    with TestClient(app) as c:
        c.post("/api/demo/reset", params={"load": "false"})
        yield c


def post_statement(client, data: bytes, name: str = "s.csv"):
    return client.post("/api/statements", files={"file": (name, data, "text/csv")})


def test_header_only_csv_is_rejected_not_imported(client):
    r = post_statement(client, HEADER)
    assert r.status_code == 400 and "no transactions" in r.json()["detail"]


def test_csv_where_every_row_is_unreadable_says_why(client):
    r = post_statement(client, HEADER + b"not a date,COFFEE,-3.00,,,\n")
    assert r.status_code == 400
    assert "no transactions" in r.json()["detail"] and "line 2" in r.json()["detail"]


@pytest.mark.parametrize(
    "name,data",
    [
        ("statement.xlsx", b"PK\x03\x04\x14\x00\x06\x00\x08\x00\x00\x00!\x00"),
        ("statement.pdf", b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n1 0 obj"),
        ("photo.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"),
    ],
)
def test_binary_file_is_called_not_a_csv(client, name, data):
    r = post_statement(client, data, name)
    assert r.status_code == 400 and "isn't a CSV" in r.json()["detail"]


def test_large_statement_5000_rows_processes_quickly(client):
    rows = [f"{1 + i % 28:02d}/{1 + i % 12:02d}/2025,CARD PAYMENT TO SHOP {i % 400},-{1 + i % 90}.50,,," for i in range(5000)]
    start = time.perf_counter()
    r = post_statement(client, HEADER + "\n".join(rows).encode())
    elapsed = time.perf_counter() - start
    assert r.status_code == 200 and r.json()["rows_new"] == 5000
    assert elapsed < 10, f"5k rows took {elapsed:.1f}s"
    assert client.get("/api/audit/summary").status_code == 200


def test_invoice_with_no_matching_supplier_and_no_email(client):
    """Empty ledger, PDF only: still a verdict, no crash, no payee."""
    pdf = (SAMPLE / "invoices/fraud_unknown_GDS-77120.pdf").read_bytes()
    r = client.post("/api/invoices", files={"invoice": ("gds.pdf", pdf, "application/pdf")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["matched_payee"] is None
    assert body["assessment"]["verdict"] in {"caution", "high_risk"}
    assert "NEW_PAYEE_HIGH_VALUE" in {f["rule_id"] for f in body["assessment"]["flags"]}


def test_demo_reset_without_load_clears_invoices_and_drafts(client):
    client.post("/api/demo/reset")
    pdf = (SAMPLE / "invoices/fraud_acme_ACME-2026-038.pdf").read_bytes()
    inv = client.post("/api/invoices", files={"invoice": ("a.pdf", pdf, "application/pdf")}).json()
    client.post("/api/actions/draft", json={"type": "verify_supplier", "invoice_id": inv["invoice"]["id"]})
    assert client.get("/api/actions").json()
    r = client.post("/api/demo/reset", params={"load": "false"})
    assert r.json() == {"status": "reset"}
    assert client.get("/api/invoices").json() == []
    assert client.get("/api/actions").json() == []
    assert client.get("/api/payees").json() == []
