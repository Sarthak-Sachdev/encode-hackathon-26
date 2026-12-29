"""Thin wrapper around the Claude API.

Every caller passes a `fallback`: if the LLM is disabled, unconfigured, slow or
returns something unusable, the fallback is returned instead. The demo must
never crash because of the AI step.
"""

from __future__ import annotations

import logging
from typing import Callable, TypeVar

import anthropic
from pydantic import BaseModel

from app.config import settings

log = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

_client: anthropic.Anthropic | None = None


def _get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic(timeout=settings.llm_timeout_seconds, max_retries=1)
    return _client


def llm_enabled() -> bool:
    return not settings.llm_disabled


def complete_json(
    prompt: str,
    schema: type[T],
    fallback: Callable[[], T],
    *,
    system: str | None = None,
    max_tokens: int = 4000,
) -> tuple[T, str]:
    """Return (validated result, source) where source is "llm" or "fallback"."""
    if not llm_enabled():
        return fallback(), "fallback"
    try:
        kwargs = dict(
            model=settings.llm_model,
            max_tokens=max_tokens,
            output_config={"effort": "low"},
            messages=[{"role": "user", "content": prompt}],
            output_format=schema,
        )
        if system:
            kwargs["system"] = system
        response = _get_client().messages.parse(**kwargs)
        if response.stop_reason != "end_turn" or response.parsed_output is None:
            log.warning("LLM gave no usable output (stop_reason=%s)", response.stop_reason)
            return fallback(), "fallback"
        return response.parsed_output, "llm"
    except Exception as exc:  # noqa: BLE001 - any failure falls back by design
        log.warning("LLM call failed, using fallback: %s", exc)
        return fallback(), "fallback"


def complete_text(
    prompt: str,
    fallback: Callable[[], str],
    *,
    system: str | None = None,
    max_tokens: int = 4000,
) -> tuple[str, str]:
    """Return (text, source) where source is "llm" or "fallback"."""
    if not llm_enabled():
        return fallback(), "fallback"
    try:
        kwargs = dict(
            model=settings.llm_model,
            max_tokens=max_tokens,
            output_config={"effort": "low"},
            messages=[{"role": "user", "content": prompt}],
        )
        if system:
            kwargs["system"] = system
        response = _get_client().messages.create(**kwargs)
        if response.stop_reason != "end_turn":
            log.warning("LLM stopped early (stop_reason=%s)", response.stop_reason)
            return fallback(), "fallback"
        text = "".join(b.text for b in response.content if b.type == "text").strip()
        return (text or fallback()), ("llm" if text else "fallback")
    except Exception as exc:  # noqa: BLE001
        log.warning("LLM call failed, using fallback: %s", exc)
        return fallback(), "fallback"
