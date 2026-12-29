"""Phase 2: the payee ledger, checked against sample-data/expected.json."""

import json
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.ledger import normaliser
from app.ledger.recurring import detect_recurring
from app.main import app

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
EXPECTED = json.loads((SAMPLE / "expected.json").read_text())["statement"]
SUPPLIERS = json.loads((SAMPLE / "suppliers.json").read_text())
CSV_BYTES = (SAMPLE / EXPECTED["file"]).read_bytes()


@pytest.fixture
def client():
    with TestClient(app) as c:
        c.post("/api/demo/reset", params={"load": "false"})
        yield c


def upload(client):
    r = client.post("/api/statements", files={"file": ("northwind.csv", CSV_BYTES, "text/csv")})
    assert r.status_code == 200, r.text
    return r.json()


def payees_by_name(client, **params):
    return {p["canonical_name"]: p for p in client.get("/api/payees", params=params).json()}


def test_upload_returns_summary(client):
    s = upload(client)
    assert s["rows_parsed"] == 265 and s["rows_new"] == 265 and s["rows_skipped"] == []
    assert s["date_range"] == EXPECTED["date_range"]


def test_reupload_does_not_duplicate(client):
    upload(client)
    first = payees_by_name(client)
    s = upload(client)
    assert s["rows_new"] == 0 and s["rows_duplicate"] == 265
    second = payees_by_name(client)
    assert {n: p["txn_count"] for n, p in first.items()} == {n: p["txn_count"] for n, p in second.items()}


def test_notion_variants_collapse_and_aws_is_not_amazon(client):
    upload(client)
    payees = payees_by_name(client)
    for name, variants in EXPECTED["merchant_groups"].items():
        detail = client.get(f"/api/payees/{payees[name]['id']}").json()
        merged = {d["raw_description"] for d in detail["raw_descriptions"]}
        assert set(variants) <= merged, name
    assert "Amazon Marketplace" in payees
    aws = client.get(f"/api/payees/{payees['AWS']['id']}").json()
    assert not any("AMZN" in d["raw_description"] for d in aws["raw_descriptions"])


def test_subscriptions_utilities_and_suppliers_are_named_correctly(client):
    """>=90% of demo merchants normalised correctly (offline mode, so this is the floor)."""
    upload(client)
    payees = payees_by_name(client)
    wanted = EXPECTED["subscriptions"] + EXPECTED["utilities"] + EXPECTED["suppliers"]
    found = [n for n in wanted if n in payees]
    assert len(found) / len(wanted) >= 0.9, set(wanted) - set(found)
    assert found == wanted  # in fact, all of them


def test_recurring_saas_matches_expected_subscriptions(client):
    upload(client)
    recurring = payees_by_name(client, category="saas", recurring="true")
    assert sorted(recurring) == sorted(EXPECTED["subscriptions"])
    assert all(p["cadence"] == "monthly" for p in recurring.values())
    utilities = payees_by_name(client, category="utility", recurring="true")
    assert sorted(utilities) == sorted(EXPECTED["utilities"])


def test_one_off_shopping_is_not_recurring(client):
    upload(client)
    payees = payees_by_name(client)
    assert payees["Amazon Marketplace"]["is_recurring"] is False


def test_each_supplier_has_exactly_one_known_bank_account_and_domain(client):
    upload(client)
    payees = payees_by_name(client)
    for s in SUPPLIERS:
        p = payees[s["name"]]
        assert p["category"] == "supplier"
        assert p["known_bank_accounts"] == [{"sort_code": s["sort_code"], "acct_last4": s["account"][-4:]}]
        assert p["known_domains"] == [s["domain"]]
        assert p["txn_count"] == s["payments_in_statement"]


def test_full_account_numbers_are_never_stored_or_returned(client):
    upload(client)
    body = json.dumps([client.get(f"/api/payees/{p['id']}").json() for p in payees_by_name(client).values()])
    for s in SUPPLIERS:
        assert s["account"] not in body


def test_demo_reset_loads_the_statement(client):
    r = client.post("/api/demo/reset").json()
    assert r["status"] == "reset" and r["ingest"]["rows_new"] == 265
    assert "Acme Print Ltd" in payees_by_name(client)


def test_llm_labels_are_used_once_then_cached(client, monkeypatch):
    calls = []

    def fake_complete_json(prompt, schema, fallback, **kw):
        calls.append(prompt)
        items = [
            {"raw": raw, "canonical_name": "Pret A Manger" if "PRET" in raw else raw.title(), "category": "other"}
            for raw in json.loads(prompt.split("STRINGS:\n", 1)[1])
        ]
        return schema(items=items), "llm"

    monkeypatch.setattr(normaliser, "complete_json", fake_complete_json)
    s = upload(client)
    assert len(calls) == 1 and s["normaliser"]["llm"] > 0
    assert "43917265" not in calls[0]  # PII masked before the AI call
    assert "Pret A Manger" in payees_by_name(client)

    calls.clear()
    upload(client)  # the ledger is rebuilt, but every string is now in merchant_cache
    assert calls == []


def test_recurring_rules():
    monthly = [date(2026, m, 5) for m in range(7, 13)]
    assert detect_recurring(monthly, [10.0] * 6) == ("monthly", date(2027, 1, 5))
    assert detect_recurring(monthly[:2], [10.0] * 2)[0] is None  # needs 3 monthly charges
    assert detect_recurring(monthly, [10, 50, 10, 50, 10, 50])[0] is None  # amounts too variable
    assert detect_recurring(monthly, [10, 50, 10, 50, 10, 50], usage_billed=True)[0] == "monthly"
    assert detect_recurring([date(2025, 3, 1), date(2026, 3, 2)], [99.0, 99.0])[0] == "annual"
    weekly = [date(2026, 7, d) for d in (1, 8, 15, 22)]
    assert detect_recurring(weekly, [5.0] * 4)[0] == "weekly"
    assert detect_recurring([date(2026, 7, 1), date(2026, 7, 20), date(2026, 9, 1)], [5.0] * 3)[0] is None
    # A £1 trial charge before full price is skipped, not treated as a wild amount swing.
    assert detect_recurring(monthly, [1.0] + [12.5] * 5)[0] == "monthly"
    assert detect_recurring(monthly[:3], [1.0, 1.0, 1.0])[0] == "monthly"  # all £1: nothing to skip
