export type DecisionType = "AUTO_APPROVE" | "MANUAL_REVIEW" | "NO_OFFER";

export interface MerchantSignals {
  rolling_7d_avg_inr: number;
  baseline_30d_avg_inr: number;
  sales_ratio_7d_vs_30d: number;
  last_3d_vs_30d_ratio: number;
  sales_drop_pct: number;
  days_since_last_dip: number;
  repayment_history_ratio: number;
  days_to_typical_restock: number;
  on_time_repayments: number;
  missed_repayments: number;
  dip_cycle_days: number;
}

export interface FeatureContribution {
  label: string;
  importance: number;
  impact: string;
}

export interface MerchantScore {
  merchant_id: string;
  name: string;
  category: string;
  city: string;
  is_golden_demo: boolean;
  moment_score: number;
  risk_score: number;
  decision: DecisionType;
  offer_amount_inr: number;
  governance_note: string;
  explanation: string;
  explanation_source: string;
  offer_accepted: boolean;
  feature_contributions?: FeatureContribution[];
  signals: MerchantSignals;
}

export interface SignalPoint {
  date: string;
  qr_settlement_inr: number;
  tx_count: number;
  is_engineered_dip: boolean;
}

export interface MerchantSignalResponse {
  merchant_id: string;
  series_30d: SignalPoint[];
}
