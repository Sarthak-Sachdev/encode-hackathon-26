"""Phase 4: the Spend Audit, checked against sample-data/expected.json."""

import json
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.audit.breach_check import find_breach
from app.audit.price_change import price_rise
from app.main import app

SAMPLE = Path(__file__).resolve().parents[2] / "sample-data"
EXPECTED = json.loads((SAMPLE / "expected.json").read_text())["statement"]


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        c.post("/api/demo/reset")
        yield c


def subs(client) -> dict[str, dict]:
    r = client.get("/api/audit/subscriptions")
    assert r.status_code == 200, r.text
    return {s["name"]: s for s in r.json()["subscriptions"]}


def test_summary_matches_expected(client):
    s = client.get("/api/audit/summary").json()
    assert s["subscription_count"] == EXPECTED["subscription_count"] == 23
    assert s["monthly_subscription_spend"] == EXPECTED["monthly_subscription_spend"] == 754.77
    assert s["breached_count"] == 2 and s["price_rise_count"] == 2 and s["likely_unused_count"] == 5
    assert s["potential_monthly_savings"] == EXPECTED["potential_monthly_savings"] == 81.73
    assert s["annualised_savings"] == round(81.73 * 12, 2)


def test_subscriptions_are_the_saas_payees_and_utilities_are_separate(client):
    body = client.get("/api/audit/subscriptions").json()
    assert sorted(s["name"] for s in body["subscriptions"]) == EXPECTED["subscriptions"]
    assert sorted(u["name"] for u in body["utilities"]) == sorted(EXPECTED["utilities"])
    for s in body["subscriptions"]:
        assert s["cadence"] == "monthly" and s["next_charge"] is not None


def test_price_rises_are_adobe_and_slack_only(client):
    rises = {n: s["price_rise"] for n, s in subs(client).items() if s["price_rise"]}
    assert set(rises) == {r["payee"] for r in EXPECTED["price_rises"]}
    for r in EXPECTED["price_rises"]:
        got = rises[r["payee"]]
        assert (got["from"], got["to"], got["month"]) == (r["from"], r["to"], r["month"])
    assert rises["Adobe Creative Cloud"]["message"] == (
        "Adobe Creative Cloud went from £56.98 → £79.97 (+40%) in October."
    )


def test_breached_vendors_with_zero_false_flags(client):
    breached = {n: s["breach"] for n, s in subs(client).items() if s["breach"]}
    assert set(breached) == set(EXPECTED["breached"])
    pv = breached["PixelVault Stock"]
    assert pv["breach_date"] == "2026-09-14" and "card last 4" in pv["data_types"]
    assert pv["message"].startswith("PixelVault Stock reported a breach on 2026-09-14 exposing")


def test_likely_unused_and_reasons(client):
    s = subs(client)
    unused = {n for n, x in s.items() if x["likely_unused"]}
    assert unused == set(EXPECTED["likely_unused"])
    for name, suite in EXPECTED["overlaps"].items():
        assert s[name]["overlaps_with"] == suite
        assert any("Overlaps" in r for r in s[name]["unused_reasons"])
    for name in EXPECTED["after_trial"]:
        assert s[name]["after_trial"] is True
        assert any("trial" in r for r in s[name]["unused_reasons"])
    # A trial charge doesn't count as the price: Loom costs £12.50, not £1.
    assert s["Loom"]["monthly_cost"] == 12.50


def test_user_toggle_overrides_the_heuristic_and_persists(client):
    s = subs(client)
    zoom, canva = s["Zoom"]["payee_id"], s["Canva"]["payee_id"]
    try:
        assert client.patch(f"/api/audit/subscriptions/{zoom}", json={"used": True}).status_code == 200
        assert client.patch(f"/api/audit/subscriptions/{canva}", json={"used": False}).status_code == 200
        s = subs(client)
        assert not s["Zoom"]["likely_unused"] and s["Zoom"]["user_marked"] == "used"
        assert s["Canva"]["likely_unused"] and s["Canva"]["user_marked"] == "unused"
        summary = client.get("/api/audit/summary").json()
        assert summary["potential_monthly_savings"] == round(81.73 - 15.99 + 10.99, 2)
        # Survives a re-upload (the ledger rebuild keeps payee rows by name).
        csv = (SAMPLE / EXPECTED["file"]).read_bytes()
        client.post("/api/statements", files={"file": ("again.csv", csv, "text/csv")})
        assert subs(client)["Canva"]["user_marked"] == "unused"
    finally:
        for pid in (zoom, canva):  # back to "not set": the heuristic decides again
            client.patch(f"/api/audit/subscriptions/{pid}", json={"used": None})
    assert client.get("/api/audit/summary").json()["potential_monthly_savings"] == 81.73


def test_toggle_unknown_payee_is_404(client):
    assert client.patch("/api/audit/subscriptions/99999", json={"used": True}).status_code == 404


def test_overlap_suggestions_fall_back_to_rules_offline(client):
    body = client.get("/api/audit/overlaps").json()
    assert body["source"] == "fallback"
    tools = {t for g in body["groups"] for t in g["tools"]}
    assert {"Zoom", "Dropbox", "Google Workspace"} <= tools


def test_empty_ledger_gives_zero_summary():
    with TestClient(app) as c:
        c.post("/api/demo/reset", params={"load": "false"})
        s = c.get("/api/audit/summary").json()
        assert s["subscription_count"] == 0 and s["potential_monthly_savings"] == 0
        c.post("/api/demo/reset")  # leave the demo data for other modules


# --- pure rules ----------------------------------------------------------------


def _months(n: int) -> list[date]:
    return [date(2026, 1 + i, 5) for i in range(n)]


def test_price_rise_rule():
    # A new price that holds is a rise, reported at the month it happened.
    r = price_rise(_months(6), [56.98] * 3 + [79.97] * 3)
    assert (r["from"], r["to"], r["month"], r["percent"]) == (56.98, 79.97, "2026-04", 40)
    # Usage-billed noise that drops back is not (AWS in the demo).
    assert price_rise(_months(6), [41.18, 38.62, 44.90, 47.31, 43.05, 45.77]) is None
    # Under £2, or under 10%, is not.
    assert price_rise(_months(4), [9.00, 9.00, 9.00, 10.50]) is None
    assert price_rise(_months(4), [100.0, 100.0, 100.0, 108.0]) is None
    # Needs three earlier charges to compare with; trial charges don't count.
    assert price_rise(_months(3), [10.0, 10.0, 20.0]) is None
    assert price_rise(_months(5), [1.00, 12.5, 12.5, 12.5, 12.5]) is None


def test_breach_matching():
    assert find_breach("PixelVault Stock", [])["id"] == "BR-2026-014"
    assert find_breach("Cloudnest Backup Ltd", [])["id"] == "BR-2026-021"
    assert find_breach("Some Vendor", ["cloudnest.app"])["id"] == "BR-2026-021"
    for name in EXPECTED["subscriptions"]:
        if name not in EXPECTED["breached"]:
            assert find_breach(name, []) is None, name
    assert find_breach("QuickBooks", []) is None  # near the decoy "QuickInvoice Hub", must not match


def test_ai_overlap_suggestions_are_filtered_to_real_subscriptions(monkeypatch):
    from app.audit import unused

    calls = []

    def fake(prompt, schema, fallback, **_):
        calls.append(prompt)
        return schema(groups=[
            unused.OverlapGroup(tools=["Zoom", "Google Workspace", "Teams"], reason="Video calls."),
            unused.OverlapGroup(tools=["Made Up Tool"], reason="Nothing real."),
        ]), "llm"

    monkeypatch.setattr(unused, "complete_json", fake)
    unused._ai_cache.clear()
    names = {"Zoom", "Google Workspace", "Slack"}
    got = unused.overlap_suggestions(names)
    assert got == {"source": "llm", "groups": [{"tools": ["Zoom", "Google Workspace"], "reason": "Video calls."}]}
    unused.overlap_suggestions(names)
    assert len(calls) == 1  # cached
    unused._ai_cache.clear()
