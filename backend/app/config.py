"""App settings, read from environment variables or the repo-root .env file."""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=REPO_ROOT / ".env", env_file_encoding="utf-8", extra="ignore"
    )

    database_url: str = f"sqlite:///{REPO_ROOT / 'backend' / 'payeeguard.db'}"
    frontend_origin: str = "http://localhost:3000"

    # LLM: the SDK reads ANTHROPIC_API_KEY (or an `ant auth login` profile) itself.
    llm_model: str = "claude-opus-5-6"
    llm_timeout_seconds: float = 30.0
    # Set LLM_DISABLED=1 to force every AI step onto its non-AI fallback
    # (offline demos, no API key, tests).
    llm_disabled: bool = False

    # Invoice Check: a new supplier's first invoice above this is flagged (NEW_PAYEE_HIGH_VALUE).
    new_payee_threshold: float = 1000.0

    # Spend Audit breach list: "local" (backend/app/data/breaches.json, fictional, the demo default)
    # or "hibp" (the local list plus recent verified breaches from haveibeenpwned.com).
    breach_source: str = "local"


settings = Settings()
