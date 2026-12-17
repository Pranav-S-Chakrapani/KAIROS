"""FastAPI backend for KAIROS credit-moment engine."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from explainer import generate_explanation, init_db, is_offer_accepted, mark_offer_accepted
from gateway import evaluate_decision_gateway
from model import KairosScorer

app = FastAPI(title="KAIROS Credit-Moment Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
scorer = KairosScorer()


def _build_merchant_score_payload(merchant_id: str) -> dict:
    if merchant_id not in scorer.merchants_by_id:
        raise HTTPException(status_code=404, detail="Merchant not found")

    m = scorer.merchants_by_id[merchant_id]
    moment_score, risk_score, feat = scorer.score_merchant(merchant_id)
    gw = evaluate_decision_gateway(
        moment_score=moment_score,
        risk_score=risk_score,
        typical_restock_amount_inr=m["typical_restock_amount_inr"],
    )

    sales_drop_pct = max(0, int(round((1.0 - feat.last_3d_vs_30d_ratio) * 100)))
    explanation, explanation_source = generate_explanation(
        merchant_name=m["name"],
        decision=gw.decision,
        offer_amount_inr=gw.offer_amount_inr,
        sales_drop_pct=sales_drop_pct,
        days_to_restock=feat.days_to_typical_restock,
        on_time_repayments=feat.on_time_repayments,
        missed_repayments=feat.missed_repayments,
        merchant_id=merchant_id,
    )

    return {
        "merchant_id": merchant_id,
        "name": m["name"],
        "category": m["category"],
        "city": m["city"],
        "is_golden_demo": m["is_golden_demo"],
        "moment_score": moment_score,
        "risk_score": risk_score,
        "decision": gw.decision,
        "offer_amount_inr": gw.offer_amount_inr,
        "governance_note": gw.governance_note,
        "explanation": explanation,
        "explanation_source": explanation_source,
        "offer_accepted": is_offer_accepted(merchant_id),
        "feature_contributions": scorer.get_feature_contributions(merchant_id),
        "signals": {
            "rolling_7d_avg_inr": feat.rolling_7d_avg,
            "baseline_30d_avg_inr": feat.baseline_30d_avg,
            "sales_ratio_7d_vs_30d": feat.sales_ratio_7d_vs_30d,
            "last_3d_vs_30d_ratio": feat.last_3d_vs_30d_ratio,
            "sales_drop_pct": sales_drop_pct,
            "days_since_last_dip": feat.days_since_last_dip,
            "repayment_history_ratio": feat.repayment_history_ratio,
            "days_to_typical_restock": feat.days_to_typical_restock,
            "on_time_repayments": feat.on_time_repayments,
            "missed_repayments": feat.missed_repayments,
            "dip_cycle_days": feat.dip_cycle_days,
        },
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "merchants_loaded": len(scorer.merchants)}


@app.get("/merchants")
def list_merchants() -> list[dict]:
    return [_build_merchant_score_payload(m["merchant_id"]) for m in scorer.merchants]


@app.get("/merchants/{merchant_id}/signal")
def get_merchant_signal(merchant_id: str) -> dict:
    if merchant_id not in scorer.merchants_by_id:
        raise HTTPException(status_code=404, detail="Merchant not found")

    m_tx = (
        scorer.tx_df[scorer.tx_df["merchant_id"] == merchant_id]
        .sort_values("date")
        .tail(30)
    )
    series = [
        {
            "date": row["date"],
            "qr_settlement_inr": float(row["qr_settlement_inr"]),
            "tx_count": int(row["tx_count"]),
            "is_engineered_dip": bool(row["is_engineered_dip"]),
        }
        for _, row in m_tx.iterrows()
    ]
    return {
        "merchant_id": merchant_id,
        "series_30d": series,
    }


@app.post("/merchants/{merchant_id}/score")
def score_merchant(merchant_id: str) -> dict:
    return _build_merchant_score_payload(merchant_id)


@app.post("/merchants/{merchant_id}/accept")
def accept_offer(merchant_id: str) -> dict:
    payload = _build_merchant_score_payload(merchant_id)
    if payload["decision"] != "AUTO_APPROVE":
        raise HTTPException(
            status_code=400,
            detail="Only AUTO_APPROVE offers can be accepted in one tap.",
        )
    mark_offer_accepted(merchant_id, payload["offer_amount_inr"])
    payload["offer_accepted"] = True
    return payload
