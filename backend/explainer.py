"""Gemini API explanation layer with SQLite caching for KAIROS."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path

from dotenv import load_dotenv
from google import genai

ROOT_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(__file__).resolve().parent / "kairos.db"

load_dotenv(ROOT_DIR / ".env")


def init_db() -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS explanation_cache (
                merchant_id TEXT NOT NULL,
                decision TEXT NOT NULL,
                explanation TEXT NOT NULL,
                source TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (merchant_id, decision)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS accepted_offers (
                merchant_id TEXT PRIMARY KEY,
                offer_amount_inr INTEGER NOT NULL,
                accepted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


def get_cached_explanation(merchant_id: str, decision: str) -> tuple[str, str] | None:
    with sqlite3.connect(DB_PATH) as conn:
        row = conn.execute(
            "SELECT explanation, source FROM explanation_cache WHERE merchant_id = ? AND decision = ?",
            (merchant_id, decision),
        ).fetchone()
        if row:
            return row[0], row[1]
    return None


def save_explanation(merchant_id: str, decision: str, explanation: str, source: str) -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO explanation_cache (merchant_id, decision, explanation, source)
            VALUES (?, ?, ?, ?)
            """,
            (merchant_id, decision, explanation, source),
        )


def mark_offer_accepted(merchant_id: str, offer_amount_inr: int) -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO accepted_offers (merchant_id, offer_amount_inr)
            VALUES (?, ?)
            """,
            (merchant_id, offer_amount_inr),
        )


def is_offer_accepted(merchant_id: str) -> bool:
    with sqlite3.connect(DB_PATH) as conn:
        row = conn.execute(
            "SELECT 1 FROM accepted_offers WHERE merchant_id = ?", (merchant_id,)
        ).fetchone()
        return row is not None


def generate_explanation(
    merchant_name: str,
    decision: str,
    offer_amount_inr: int,
    sales_drop_pct: int,
    days_to_restock: int,
    on_time_repayments: int,
    missed_repayments: int,
    merchant_id: str,
) -> tuple[str, str]:
    """Return (explanation_text, source) using cache or Gemini API."""
    if decision == "NO_OFFER":
        return (
            "Your daily QR settlements are tracking normally with no immediate restock gap detected.",
            "rule",
        )

    cached = get_cached_explanation(merchant_id, decision)
    if cached:
        return cached

    demo_mode = os.getenv("DEMO_MODE", "").strip().lower() in {"1", "true", "yes"}
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not demo_mode and api_key and api_key != "your_gemini_api_key_here":
        try:
            client = genai.Client(api_key=api_key)
            prompt = (
                f"You are KAIROS, an embedded credit assistant inside a merchant payments app in India.\n"
                f"Write a warm, clear, 1-2 sentence plain-language explanation for {merchant_name} "
                f"(a small business owner, non-technical).\n"
                f"Decision: {decision}\n"
                f"Offer amount: ₹{offer_amount_inr:,}\n"
                f"Recent QR sales dip: {sales_drop_pct}% below 30-day average\n"
                f"Days until usual restock: {days_to_restock}\n"
                f"Repayment record: {on_time_repayments} on-time, {missed_repayments} missed.\n"
                f"If AUTO_APPROVE, mention the dip ahead of their usual restock, the ₹{offer_amount_inr:,} offer, "
                f"and their strong repayment record. If MANUAL_REVIEW, politely say a credit moment was spotted "
                f"and our team is doing a quick manual check before confirming."
            )
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt,
            )
            text = (response.text or "").strip()
            if text:
                save_explanation(merchant_id, decision, text, "gemini")
                return text, "gemini"
        except Exception:
            pass

    # Deterministic fallback when GEMINI_API_KEY is not configured
    if decision == "AUTO_APPROVE":
        text = (
            f"Your QR sales dipped {sales_drop_pct}% ahead of your usual restock — "
            f"here's ₹{offer_amount_inr:,} to cover inventory, pre-approved based on your "
            f"{on_time_repayments} on-time repayments."
        )
    else:
        text = (
            f"We noticed a {sales_drop_pct}% sales dip ahead of your restock cycle; "
            f"your request is routed for a quick manual underwriting check before we confirm an offer."
        )
    save_explanation(merchant_id, decision, text, "fallback")
    return text, "fallback"
