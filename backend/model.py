"""Feature engineering and scikit-learn scoring models for KAIROS."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


@dataclass
class MerchantFeatures:
    merchant_id: str
    rolling_7d_avg: float
    baseline_30d_avg: float
    sales_ratio_7d_vs_30d: float
    last_3d_vs_30d_ratio: float
    days_since_last_dip: int
    repayment_history_ratio: float
    days_to_typical_restock: int
    on_time_repayments: int
    missed_repayments: int
    dip_cycle_days: int


class KairosScorer:
    """Trains and serves moment_score and risk_score models on synthetic data."""

    def __init__(self) -> None:
        self.merchants: list[dict] = []
        self.merchants_by_id: dict[str, dict] = {}
        self.tx_df: pd.DataFrame = pd.DataFrame()
        self.features_by_id: dict[str, MerchantFeatures] = {}
        self.moment_model = GradientBoostingClassifier(
            n_estimators=40, max_depth=3, random_state=42
        )
        self.risk_model = GradientBoostingClassifier(
            n_estimators=40, max_depth=3, random_state=42
        )
        self._load_and_train()

    def _load_and_train(self) -> None:
        merchants_path = DATA_DIR / "merchants.json"
        tx_path = DATA_DIR / "transactions.csv"

        with merchants_path.open("r", encoding="utf-8") as f:
            self.merchants = json.load(f)
        self.merchants_by_id = {m["merchant_id"]: m for m in self.merchants}
        self.tx_df = pd.read_csv(tx_path)

        X_moment = []
        y_moment = []
        X_risk = []
        y_risk = []

        for m in self.merchants:
            mid = m["merchant_id"]
            m_tx = self.tx_df[self.tx_df["merchant_id"] == mid].sort_values("date")
            feat = self._compute_features(m, m_tx)
            self.features_by_id[mid] = feat

            X_moment.append(
                [
                    feat.sales_ratio_7d_vs_30d,
                    feat.last_3d_vs_30d_ratio,
                    feat.days_since_last_dip,
                    feat.days_to_typical_restock,
                ]
            )
            # Label: 1 if currently in an engineered dip (last 3 days)
            recent_dip = bool(m_tx.tail(3)["is_engineered_dip"].any())
            y_moment.append(1 if recent_dip else 0)

            X_risk.append(
                [
                    feat.repayment_history_ratio,
                    feat.on_time_repayments,
                    feat.missed_repayments,
                    feat.baseline_30d_avg,
                ]
            )
            # Label: 1 if strong repayment history (ratio > 0.72)
            y_risk.append(1 if feat.repayment_history_ratio > 0.72 else 0)

        self.moment_model.fit(np.array(X_moment), np.array(y_moment))
        self.risk_model.fit(np.array(X_risk), np.array(y_risk))

    @staticmethod
    def _compute_features(merchant: dict, m_tx: pd.DataFrame) -> MerchantFeatures:
        sales = m_tx["qr_settlement_inr"].to_numpy()
        last_7 = float(np.mean(sales[-7:]))
        last_3 = float(np.mean(sales[-3:]))
        baseline_30 = float(np.mean(sales[-30:]))

        sales_ratio = round(last_7 / max(1.0, baseline_30), 4)
        last_3_ratio = round(last_3 / max(1.0, baseline_30), 4)

        # Detect days since last dip (< 72% of 30-day baseline)
        dip_threshold = 0.72 * baseline_30
        dip_indices = np.where(sales < dip_threshold)[0]
        if len(dip_indices) > 0:
            days_since_last_dip = int((len(sales) - 1) - dip_indices[-1])
        else:
            days_since_last_dip = 90

        on_time = int(merchant["on_time_repayments"])
        missed = int(merchant["missed_repayments"])
        repayment_ratio = round(on_time / max(1, on_time + missed), 4)

        cycle = int(merchant["dip_cycle_days"])
        if days_since_last_dip <= 2:
            days_to_restock = 0
        else:
            days_to_restock = int((cycle - (days_since_last_dip % cycle)) % cycle)

        return MerchantFeatures(
            merchant_id=merchant["merchant_id"],
            rolling_7d_avg=round(last_7, 2),
            baseline_30d_avg=round(baseline_30, 2),
            sales_ratio_7d_vs_30d=sales_ratio,
            last_3d_vs_30d_ratio=last_3_ratio,
            days_since_last_dip=days_since_last_dip,
            repayment_history_ratio=repayment_ratio,
            days_to_typical_restock=days_to_restock,
            on_time_repayments=on_time,
            missed_repayments=missed,
            dip_cycle_days=cycle,
        )

    def score_merchant(self, merchant_id: str) -> tuple[float, float, MerchantFeatures]:
        feat = self.features_by_id[merchant_id]
        x_m = np.array(
            [
                [
                    feat.sales_ratio_7d_vs_30d,
                    feat.last_3d_vs_30d_ratio,
                    feat.days_since_last_dip,
                    feat.days_to_typical_restock,
                ]
            ]
        )
        x_r = np.array(
            [
                [
                    feat.repayment_history_ratio,
                    feat.on_time_repayments,
                    feat.missed_repayments,
                    feat.baseline_30d_avg,
                ]
            ]
        )
        moment_prob = float(self.moment_model.predict_proba(x_m)[0][1])
        risk_prob = float(self.risk_model.predict_proba(x_r)[0][1])
        return round(moment_prob, 3), round(risk_prob, 3), feat

    def get_feature_contributions(self, merchant_id: str) -> list[dict]:
        """Return ranked feature contributions using model feature_importances_."""
        feat = self.features_by_id[merchant_id]
        m_imp = self.moment_model.feature_importances_
        r_imp = self.risk_model.feature_importances_

        sales_drop_pct = max(0, int(round((1.0 - feat.last_3d_vs_30d_ratio) * 100)))
        repay_pct = int(round(feat.repayment_history_ratio * 100))

        def _impact_label(imp: float, positive: bool | None = None) -> str:
            if positive is True:
                return "positive impact"
            if positive is False:
                return "negative impact"
            if imp >= 0.30:
                return "high impact"
            if imp >= 0.12:
                return "medium impact"
            return "low impact"

        contributions = [
            {
                "label": f"QR sales -{sales_drop_pct}% vs 30-day baseline",
                "importance": round(float(m_imp[1]), 3),
                "impact": _impact_label(float(m_imp[1])),
            },
            {
                "label": f"{repay_pct}% on-time repayment history ({feat.on_time_repayments} on-time, {feat.missed_repayments} missed)",
                "importance": round(float(r_imp[0]), 3),
                "impact": _impact_label(
                    float(r_imp[0]), positive=feat.repayment_history_ratio > 0.72
                ),
            },
            {
                "label": f"{feat.days_to_typical_restock} days to typical restock ({feat.dip_cycle_days}-day cycle)",
                "importance": round(float(m_imp[3]), 3),
                "impact": _impact_label(float(m_imp[3])),
            },
            {
                "label": f"7-day rolling avg ₹{int(round(feat.rolling_7d_avg)):,} vs ₹{int(round(feat.baseline_30d_avg)):,} baseline",
                "importance": round(float(m_imp[0]), 3),
                "impact": _impact_label(float(m_imp[0])),
            },
            {
                "label": f"{feat.days_since_last_dip} days since last significant dip",
                "importance": round(float(m_imp[2]), 3),
                "impact": _impact_label(float(m_imp[2])),
            },
        ]

        contributions.sort(key=lambda c: c["importance"], reverse=True)
        return contributions
