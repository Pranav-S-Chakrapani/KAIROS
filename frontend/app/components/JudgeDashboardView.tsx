"use client";

import React, { useState } from "react";
import { DecisionType, MerchantScore } from "../types";
import { GatewayFlowDiagram } from "./GatewayFlowDiagram";

interface JudgeDashboardViewProps {
  merchants: MerchantScore[];
  onInspectInApp: (merchantId: string) => void;
}

const DECISION_BADGE: Record<DecisionType, string> = {
  AUTO_APPROVE: "bg-[#e4f5ee] text-[#1f7a5c] border-[#1f7a5c]/30",
  MANUAL_REVIEW: "bg-[#fdeee1] text-[#c85a28] border-[#c85a28]/30",
  NO_OFFER: "bg-slate-100 text-slate-600 border-slate-200",
};

export function JudgeDashboardView({
  merchants,
  onInspectInApp,
}: JudgeDashboardViewProps) {
  const [showFlow, setShowFlow] = useState(false);
  const [filterDecision, setFilterDecision] = useState<string>("ALL");
  const [inspected, setInspected] = useState<MerchantScore | null>(
    merchants[0] ?? null
  );

  const autoCount = merchants.filter((m) => m.decision === "AUTO_APPROVE").length;
  const manualCount = merchants.filter((m) => m.decision === "MANUAL_REVIEW").length;
  const noOfferCount = merchants.filter((m) => m.decision === "NO_OFFER").length;

  const filtered =
    filterDecision === "ALL"
      ? merchants
      : merchants.filter((m) => m.decision === filterDecision);

  return (
    <div className="space-y-6">
      {/* Top KPI Row + Gateway Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div className="bg-white/80 rounded-[12px] border border-slate-200/80 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              TOTAL MERCHANTS
            </div>
            <div className="text-2xl font-bold tabular-nums text-[#13213f] mt-1">
              {merchants.length}
            </div>
          </div>
          <div className="bg-[#e4f5ee] rounded-[16px] border-2 border-[#1f7a5c]/35 border-l-4 border-l-[#1f7a5c] kairos-shadow-card p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f7a5c]">
              AUTO-APPROVED
            </div>
            <div className="text-3xl font-extrabold tracking-tight tabular-nums text-[#13213f] mt-1">
              {autoCount}
            </div>
          </div>
          <div className="bg-[#fdeee1] rounded-[16px] border-2 border-[#c85a28]/35 border-l-4 border-l-[#c85a28] kairos-shadow-card p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#c85a28]">
              MANUAL REVIEW
            </div>
            <div className="text-3xl font-extrabold tracking-tight tabular-nums text-[#13213f] mt-1">
              {manualCount}
            </div>
          </div>
          <div className="bg-white/80 rounded-[12px] border border-slate-200/80 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              NO OFFER
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-500 mt-1">
              {noOfferCount}
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowFlow((prev) => !prev)}
          className="px-4 py-3 rounded-[14px] bg-[#13213f] hover:bg-[#1d3a6e] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          {showFlow ? "Hide Decision Gateway Flow" : "Show Decision Gateway Flow"}
        </button>
      </div>

      {showFlow && <GatewayFlowDiagram />}

      {/* Main Grid: Table + Explainability Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Merchants Table */}
        <div className="lg:col-span-7 bg-white rounded-[14px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#c85a28] font-semibold">
                LIVE PORTFOLIO SCORING
              </p>
              <h3 className="text-base font-bold text-[#13213f]">
                Synthetic Merchants ({filtered.length})
              </h3>
            </div>
            <div className="flex gap-1.5">
              {["ALL", "AUTO_APPROVE", "MANUAL_REVIEW", "NO_OFFER"].map((d) => (
                <button
                  key={d}
                  onClick={() => setFilterDecision(d)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase cursor-pointer transition-colors ${
                    filterDecision === d
                      ? "bg-[#13213f] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {d.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                <tr className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Merchant</th>
                  <th className="py-3 px-3">Moment</th>
                  <th className="py-3 px-3">Risk</th>
                  <th className="py-3 px-4">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m) => {
                  const isSelected = inspected?.merchant_id === m.merchant_id;
                  return (
                    <tr
                      key={m.merchant_id}
                      onClick={() => setInspected(m)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-[#eaf0fb]/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#13213f]">
                          {m.is_golden_demo ? "★ " : ""}
                          {m.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {m.category} · {m.city}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs font-semibold text-[#13213f]">
                        {m.moment_score.toFixed(2)}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs font-semibold text-[#13213f]">
                        {m.risk_score.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold border ${
                            DECISION_BADGE[m.decision]
                          }`}
                        >
                          {m.decision}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Explainability Panel */}
        <div className="lg:col-span-5 bg-white rounded-[14px] border border-slate-200 shadow-sm p-6 sticky top-6">
          {inspected ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#c85a28] font-semibold">
                    SIGNAL EXPLAINABILITY
                  </p>
                  <h3 className="text-lg font-bold text-[#13213f]">
                    {inspected.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {inspected.category} · {inspected.city}
                  </p>
                </div>
                <button
                  onClick={() => onInspectInApp(inspected.merchant_id)}
                  className="px-3 py-1.5 rounded-[10px] bg-[#eaf0fb] hover:bg-[#d7e3f7] text-[#1d3a6e] text-xs font-semibold cursor-pointer"
                >
                  Open in App →
                </button>
              </div>

              <div className="rounded-[12px] p-3.5 bg-slate-50 border border-slate-200">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                  GOVERNANCE RATIONALE
                </div>
                <p className="text-xs text-[#13213f] font-medium">
                  {inspected.governance_note}
                </p>
              </div>

              <div className="rounded-[12px] p-3.5 bg-[#eaf0fb]/60 border border-[#1d3a6e]/15">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1d3a6e] font-semibold">
                    PLAIN-LANGUAGE EXPLANATION
                  </span>
                  <span className="font-mono text-[10px] uppercase text-slate-500">
                    via {inspected.explanation_source}
                  </span>
                </div>
                <p className="text-xs text-[#13213f] leading-relaxed">
                  {inspected.explanation}
                </p>
              </div>

              {inspected.feature_contributions && inspected.feature_contributions.length > 0 && (
                <div className="rounded-[12px] p-3.5 border border-slate-200 bg-white">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-2">
                    RANKED FEATURE CONTRIBUTIONS (MODEL)
                  </div>
                  <ul className="space-y-2">
                    {inspected.feature_contributions.map((fc, idx) => {
                      const badgeStyle =
                        fc.impact === "positive impact"
                          ? "bg-[#e4f5ee] text-[#1f7a5c]"
                          : fc.impact === "negative impact" || fc.impact === "high impact"
                          ? "bg-[#fdeee1] text-[#c85a28]"
                          : "bg-[#eaf0fb] text-[#1d3a6e]";
                      return (
                        <li
                          key={fc.label}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-[#13213f] font-medium">
                            <span className="font-mono text-slate-400 mr-1.5">
                              #{idx + 1}
                            </span>
                            {fc.label}
                          </span>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold ${badgeStyle}`}
                          >
                            {fc.impact}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">7-Day Rolling Avg</div>
                  <div className="font-bold text-[#13213f] text-sm mt-0.5">
                    ₹{Math.round(inspected.signals.rolling_7d_avg_inr).toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">30-Day Baseline</div>
                  <div className="font-bold text-[#13213f] text-sm mt-0.5">
                    ₹{Math.round(inspected.signals.baseline_30d_avg_inr).toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">Recent Sales Drop</div>
                  <div className="font-bold text-[#c85a28] text-sm mt-0.5">
                    {inspected.signals.sales_drop_pct}%
                  </div>
                </div>
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">Days to Restock</div>
                  <div className="font-bold text-[#13213f] text-sm mt-0.5">
                    {inspected.signals.days_to_typical_restock} days
                  </div>
                </div>
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">Repayment History</div>
                  <div className="font-bold text-[#1f7a5c] text-sm mt-0.5">
                    {inspected.signals.on_time_repayments} on-time /{" "}
                    {inspected.signals.missed_repayments} missed
                  </div>
                </div>
                <div className="p-3 rounded-[10px] border border-slate-200">
                  <div className="text-slate-500">Offer Amount</div>
                  <div className="font-bold text-[#13213f] text-sm mt-0.5">
                    {inspected.offer_amount_inr > 0
                      ? `₹${inspected.offer_amount_inr.toLocaleString("en-IN")}`
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500">
              Select a merchant from the table to inspect their signals.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
