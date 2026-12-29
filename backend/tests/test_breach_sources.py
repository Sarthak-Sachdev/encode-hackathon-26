"""Phase 4 stretch: the optional Have I Been Pwned breach list, with the local file as fallback."""

from datetime import date, timedelta

import httpx
import pytest

from app.audit import breach_check
from app.config import settings

RECENT = (date.today() - timedelta(days=100)).isoformat()


def hibp_entry(**kw):
    entry = {"Name": "Dropbox", "Title": "Dropbox", "Domain": "dropbox.com", "BreachDate": RECENT,
             "DataClasses": ["Email addresses", "Passwords"], "IsVerified": True, "IsFabricated": False,
             "IsSpamList": False, "IsRetired": False, "IsMalware": False}
    return {**entry, **kw}


@pytest.fixture
def hibp(monkeypatch):
    """Switch the source to HIBP and serve a fake API response."""
    def serve(payload=None, error=None):
        def fake_get(url, **kwargs):
            assert url == breach_check.HIBP_URL and "user-agent" in {k.lower() for k in kwargs["headers"]}
            if error:
                raise error
            return httpx.Response(200, json=payload, request=httpx.Request("GET", url))
        monkeypatch.setattr(breach_check.httpx, "get", fake_get)
        monkeypatch.setattr(settings, "breach_source", "hibp")
        breach_check._breaches.cache_clear()
    yield serve
    breach_check._breaches.cache_clear()


def test_local_list_is_the_default(monkeypatch):
    monkeypatch.setattr(breach_check.httpx, "get", lambda *a, **k: pytest.fail("no network call by default"))
    breach_check._breaches.cache_clear()
    assert find("Dropbox") is None and find("PixelVault Stock")["id"] == "BR-2026-014"


def find(name):
    return breach_check.find_breach(name, [])


def test_hibp_adds_recent_verified_breaches(hibp):
    hibp([
        hibp_entry(),
        hibp_entry(Name="Adobe", Title="Adobe", Domain="adobe.com"),
        hibp_entry(Name="Canva", Title="Canva", Domain="canva.com", BreachDate="2019-05-24"),  # too old
        hibp_entry(Name="Zoom", Title="Zoom", IsVerified=False),
        hibp_entry(Name="Miro", Title="Miro", IsFabricated=True),
        hibp_entry(Name="Xero", Title="Xero", IsSpamList=True),
    ])
    dropbox = find("Dropbox")
    assert dropbox["id"] == "HIBP-Dropbox" and dropbox["data_types"] == ["email addresses", "passwords"]
    assert breach_check.breach_message("Dropbox", dropbox).endswith("Source: Have I Been Pwned.")
    assert find("Adobe Creative Cloud")["id"] == "HIBP-Adobe"  # a vendor's name, then its product
    for name in ("Canva", "Zoom", "Miro", "Xero"):
        assert find(name) is None, name
    assert find("PixelVault Stock")["id"] == "BR-2026-014"  # the local list still applies


def test_hibp_failure_falls_back_to_the_local_list(hibp, caplog):
    hibp(error=httpx.ConnectError("blocked"))
    assert find("PixelVault Stock")["id"] == "BR-2026-014"
    assert find("Dropbox") is None
    assert "Have I Been Pwned" in caplog.text


def test_short_or_partial_names_do_not_match(hibp):
    hibp([hibp_entry(Name="Box", Title="Box", Domain="box.com")])
    assert find("Dropbox") is None and find("Boxed Water") is None
    assert find("Box") is not None


def test_check_ai_reports_fallbacks_and_fails_offline(capsys):
    from app.check_ai import main

    assert main() == 1  # tests run with LLM_DISABLED=1: every step must say so
    out = capsys.readouterr().out
    assert out.count("FALLBACK |") == 4 and "4 step(s) used the fallback" in out
