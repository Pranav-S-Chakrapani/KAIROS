"""Decision Gateway governance logic for KAIROS.

Enforces the non-negotiable rule:
  - High moment_score (> 0.7) AND high risk_score (> 0.6) -> AUTO_APPROVE + offer amount
  - High moment_score (> 0.7) AND low/moderate risk_score (<= 0.6) -> MANUAL_REVIEW
  - Otherwise -> NO_OFFER
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

DecisionType = Literal["AUTO_APPROVE", "MANUAL_REVIEW", "NO_OFFER"]


@dataclass(frozen=True)
class GatewayResult:
    decision: DecisionType
    offer_amount_inr: int
    governance_note: str


def evaluate_decision_gateway(
    moment_score: float,
    risk_score: float,
    typical_restock_amount_inr: int = 15000,
) -> GatewayResult:
    """Pure function implementing the KAIROS Decision Gateway."""
    if moment_score > 0.7 and risk_score > 0.6:
        # Round offer amount to nearest ₹500, minimum ₹5,000
        rounded_offer = max(5000, int(round(typical_restock_amount_inr / 500.0) * 500))
        return GatewayResult(
            decision="AUTO_APPROVE",
            offer_amount_inr=rounded_offer,
            governance_note="High-confidence credit moment & strong repayment history: auto-approved.",
        )
    elif moment_score > 0.7 and risk_score <= 0.6:
        return GatewayResult(
            decision="MANUAL_REVIEW",
            offer_amount_inr=0,
            governance_note="Credit moment detected, but risk score <= 0.60: routed to Manual Underwriting.",
        )
    else:
        return GatewayResult(
            decision="NO_OFFER",
            offer_amount_inr=0,
            governance_note="No immediate credit-moment detected above threshold (moment_score <= 0.70).",
        )
