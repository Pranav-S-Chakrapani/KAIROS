"use client";

import React, { useState } from "react";
import { MerchantScore, SignalPoint } from "../types";
import { CashFlowChart } from "./CashFlowChart";

interface MerchantAppViewProps {
  merchants: MerchantScore[];
  selectedMerchant: MerchantScore;
  series: SignalPoint[];
  onSelectMerchant: (merchantId: string) => void;
  onAcceptOffer: (merchantId: string) => Promise<void>;
}

export function MerchantAppView({
  merchants,
  selectedMerchant,
  series,
  onSelectMerchant,
  onAcceptOffer,
}: MerchantAppViewProps) {
  const [accepting, setAccepting] = useState(false);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      await onAcceptOffer(selectedMerchant.merchant_id);
    } finally {
      setAccepting(false);
    }
  };

  const latestDay = series[series.length - 1];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left column: Demo Controls & Context */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white rounded-[16px] border border-slate-200/80 kairos-shadow-card p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#c85a28] font-semibold">
            MERCHANT SIMULATOR
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#13213f] mt-1">
            In-App Credit Moment
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Switch between synthetic merchants to see how KAIROS detects pre-restock
            cash-flow dips in real time and surfaces explainable offers inside the
            merchant&apos;s Paytm-style app.
          </p>

          <div className="mt-5">
            <label
              htmlFor="merchant-select"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2"
            >
              Active Merchant Profile
            </label>
            <select
              id="merchant-select"
              value={selectedMerchant.merchant_id}
              onChange={(e) => onSelectMerchant(e.target.value)}
              className="w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#13213f] focus:outline-none focus:ring-2 focus:ring-[#1d3a6e]"
            >
              {merchants.map((m) => (
                <option key={m.merchant_id} value={m.merchant_id}>
                  {m.is_golden_demo ? "★ " : ""}
                  {m.name} — {m.decision}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-[12px] bg-[#eaf0fb] border border-[#1d3a6e]/15 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#1d3a6e] font-semibold">
                Moment Score
              </div>
              <div className="text-3xl font-extrabold tracking-tight tabular-nums text-[#13213f] mt-1">
                {(selectedMerchant.moment_score * 100).toFixed(0)}%
              </div>
            </div>
            <div className="rounded-[12px] bg-[#eaf0fb] border border-[#1d3a6e]/15 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#1d3a6e] font-semibold">
                Risk Score
              </div>
              <div className="text-3xl font-extrabold tracking-tight tabular-nums text-[#13213f] mt-1">
                {(selectedMerchant.risk_score * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Realistic Device Chrome */}
      <div className="lg:col-span-7 flex justify-center">
        <div className="w-full max-w-[396px] rounded-[46px] p-[10px] bg-gradient-to-b from-[#1e2d4f] to-[#0d172e] shadow-[0_24px_60px_-12px_rgba(19,33,63,0.42)]">
          <div className="rounded-[38px] bg-[#f6f8fc] overflow-hidden flex flex-col">
            {/* Phone Status Bar + Dynamic Island */}
            <div className="bg-[#13213f] text-white px-6 pt-3 pb-4 relative">
              <div className="mx-auto w-24 h-5 rounded-full bg-black/80 mb-2.5 flex items-center justify-end px-2">
                <span className="w-2 h-2 rounded-full bg-[#1d3a6e]" />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono opacity-85 mb-3">
                <span className="font-semibold">9:41</span>
                <span className="tracking-wider text-[10px]">PAYTM BIZ · KAIROS</span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-flex items-end gap-[1.5px] h-2.5">
                    <span className="w-[2px] h-1 bg-white rounded-xs" />
                    <span className="w-[2px] h-1.5 bg-white rounded-xs" />
                    <span className="w-[2px] h-2 bg-white rounded-xs" />
                    <span className="w-[2px] h-2.5 bg-white rounded-xs" />
                  </span>
                  <span className="w-4 h-2.5 rounded-[3px] border border-white/80 p-[1px] flex items-center">
                    <span className="w-full h-full bg-[#1f7a5c] rounded-[1px]" />
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-300 font-medium">{selectedMerchant.category}</div>
                  <div className="text-lg font-extrabold tracking-tight">
                    {selectedMerchant.name}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-white/15 text-white">
                  {selectedMerchant.city}
                </span>
              </div>
            </div>

          {/* Phone Body */}
          <div className="p-4 space-y-4">
            {/* Today's Settlement Summary */}
            <div className="bg-white rounded-[14px] p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  TODAY&apos;S QR SETTLEMENT
                </span>
                <span className="text-xs font-medium text-[#1d3a6e]">
                  {latestDay ? `${latestDay.tx_count} txns` : "—"}
                </span>
              </div>
              <div className="text-2xl font-bold text-[#13213f] mt-1">
                ₹{latestDay ? Math.round(latestDay.qr_settlement_inr).toLocaleString("en-IN") : "0"}
              </div>
              <div className="mt-3">
                <CashFlowChart
                  series={series}
                  baseline30d={selectedMerchant.signals.baseline_30d_avg_inr}
                />
              </div>
            </div>

            {/* Animated Offer / Gateway Card */}
            {selectedMerchant.decision === "AUTO_APPROVE" && (
              <div
                key={`offer-${selectedMerchant.merchant_id}`}
                className="kairos-offer-enter rounded-[18px] p-4 border-2 border-[#1f7a5c]/35 bg-[#e4f5ee] kairos-shadow-hero"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f7a5c]">
                    PRE-APPROVED RESTOCK CREDIT
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white text-[#1f7a5c] font-semibold">
                    INSTANT
                  </span>
                </div>

                <div className="text-3xl font-extrabold tracking-tight tabular-nums text-[#13213f] mt-2">
                  ₹{selectedMerchant.offer_amount_inr.toLocaleString("en-IN")}
                </div>

                <p className="text-xs text-[#13213f] leading-relaxed mt-2 bg-white/80 rounded-[10px] p-2.5">
                  {selectedMerchant.explanation}
                </p>

                {selectedMerchant.offer_accepted ? (
                  <div className="mt-3 w-full py-2.5 rounded-[12px] bg-[#1f7a5c] text-white text-center text-sm font-semibold">
                    ✓ Credited to Settlement Account
                  </div>
                ) : (
                  <button
                    onClick={handleAccept}
                    disabled={accepting}
                    className="mt-3 w-full py-2.5 rounded-[12px] bg-[#c85a28] hover:bg-[#b04d20] hover:scale-[1.015] active:scale-[0.985] text-white text-sm font-bold shadow-[0_4px_14px_rgba(200,90,40,0.35)] hover:shadow-[0_6px_18px_rgba(200,90,40,0.45)] transition-all duration-150 cursor-pointer disabled:opacity-60"
                  >
                    {accepting ? "Processing..." : "Accept in one tap"}
                  </button>
                )}
              </div>
            )}

            {selectedMerchant.decision === "MANUAL_REVIEW" && (
              <div className="rounded-[14px] p-4 border border-[#c85a28]/30 bg-[#fdeee1] shadow-sm">
                <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#c85a28]">
                  UNDERWRITING CHECK IN PROGRESS
                </span>
                <p className="text-xs text-[#13213f] leading-relaxed mt-2">
                  {selectedMerchant.explanation}
                </p>
              </div>
            )}

            {selectedMerchant.decision === "NO_OFFER" && (
              <div className="rounded-[14px] p-4 border border-slate-200 bg-white shadow-sm">
                <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  CASH FLOW HEALTHY
                </span>
                <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                  {selectedMerchant.explanation}
                </p>
              </div>
            )}
          </div>
          {/* Home Indicator Bar */}
          <div className="pb-2.5 pt-1 flex justify-center">
            <div className="w-28 h-1 rounded-full bg-[#13213f]/25" />
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
