"""Resilience and DEMO_MODE tests for the KAIROS Gemini explanation layer."""

from __future__ import annotations

from unittest.mock import MagicMock, patch

import explainer


def _call_generate(merchant_id: str, decision: str = "AUTO_APPROVE") -> tuple[str, str]:
    return explainer.generate_explanation(
        merchant_name="Meera's Store",
        decision=decision,
        offer_amount_inr=15000,
        sales_drop_pct=40,
        days_to_restock=0,
        on_time_repayments=14,
        missed_repayments=0,
        merchant_id=merchant_id,
    )


def test_fallback_on_timeout(monkeypatch, tmp_path):
    monkeypatch.setattr(explainer, "DB_PATH", tmp_path / "test.db")
    explainer.init_db()
    monkeypatch.setenv("DEMO_MODE", "false")
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key")

    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = TimeoutError("Request timed out")

    with patch("explainer.genai.Client", return_value=mock_client):
        text, source = _call_generate("test-timeout-001")

    assert source == "fallback"
    assert "₹15,000" in text
    assert "40%" in text


def test_fallback_on_429_rate_limit(monkeypatch, tmp_path):
    monkeypatch.setattr(explainer, "DB_PATH", tmp_path / "test.db")
    explainer.init_db()
    monkeypatch.setenv("DEMO_MODE", "false")
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key")

    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = RuntimeError("429 RESOURCE_EXHAUSTED")

    with patch("explainer.genai.Client", return_value=mock_client):
        text, source = _call_generate("test-429-001")

    assert source == "fallback"
    assert "₹15,000" in text


def test_fallback_on_500_server_error(monkeypatch, tmp_path):
    monkeypatch.setattr(explainer, "DB_PATH", tmp_path / "test.db")
    explainer.init_db()
    monkeypatch.setenv("DEMO_MODE", "false")
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key")

    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = RuntimeError("500 INTERNAL_SERVER_ERROR")

    with patch("explainer.genai.Client", return_value=mock_client):
        text, source = _call_generate("test-500-001", decision="MANUAL_REVIEW")

    assert source == "fallback"
    assert "manual underwriting" in text.lower()


def test_demo_mode_skips_live_api(monkeypatch, tmp_path):
    monkeypatch.setattr(explainer, "DB_PATH", tmp_path / "test.db")
    explainer.init_db()
    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key")

    with patch("explainer.genai.Client") as mock_client_cls:
        text, source = _call_generate("test-demo-001")

    mock_client_cls.assert_not_called()
    assert source == "fallback"
    assert "₹15,000" in text
