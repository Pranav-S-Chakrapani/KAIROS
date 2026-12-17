"""Unit tests for the KAIROS Decision Gateway governance logic."""

from gateway import evaluate_decision_gateway


def test_auto_approve_when_both_thresholds_exceeded():
    res = evaluate_decision_gateway(moment_score=0.85, risk_score=0.78, typical_restock_amount_inr=15000)
    assert res.decision == "AUTO_APPROVE"
    assert res.offer_amount_inr == 15000


def test_manual_review_when_moment_high_and_risk_low():
    res = evaluate_decision_gateway(moment_score=0.88, risk_score=0.45, typical_restock_amount_inr=15000)
    assert res.decision == "MANUAL_REVIEW"
    assert res.offer_amount_inr == 0


def test_manual_review_at_exact_risk_boundary():
    res = evaluate_decision_gateway(moment_score=0.75, risk_score=0.60, typical_restock_amount_inr=12000)
    assert res.decision == "MANUAL_REVIEW"
    assert res.offer_amount_inr == 0


def test_no_offer_when_moment_low():
    res = evaluate_decision_gateway(moment_score=0.55, risk_score=0.95, typical_restock_amount_inr=20000)
    assert res.decision == "NO_OFFER"
    assert res.offer_amount_inr == 0


def test_no_offer_at_exact_moment_boundary():
    res = evaluate_decision_gateway(moment_score=0.70, risk_score=0.90, typical_restock_amount_inr=20000)
    assert res.decision == "NO_OFFER"
    assert res.offer_amount_inr == 0
