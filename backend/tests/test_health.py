import os

os.environ["LLM_DISABLED"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_health():
    with TestClient(app) as client:
        r = client.get("/api/health")
        assert r.status_code == 200
        assert r.json() == {"status": "ok", "llm": "disabled"}


def test_llm_falls_back_when_disabled():
    with TestClient(app) as client:
        r = client.get("/api/health/llm")
        assert r.json()["source"] == "fallback"


def test_demo_reset():
    with TestClient(app) as client:
        assert client.post("/api/demo/reset", params={"load": "false"}).json()["status"] == "reset"
