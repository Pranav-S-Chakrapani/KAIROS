"use client";

import React from "react";

export function GatewayFlowDiagram() {
  const steps = [
    {
      label: "1. SIGNAL",
      title: "QR Settlements",
      desc: "Continuous 90-day daily cash-flow stream",
      bg: "bg-[#eaf0fb]",
      border: "border-[#1d3a6e]/20",
      text: "text-[#13213f]",
    },
    {
      label: "2. DETECT",
      title: "Pre-Restock Dip",
      desc: "7d vs 30d rolling drop & cycle timing",
      bg: "bg-[#fdeee1]",
      border: "border-[#c85a28]/30",
      text: "text-[#c85a28]",
    },
    {
      label: "3. SCORE",
      title: "ML Dual-Score",
      desc: "moment_score & risk_score (0–1)",
      bg: "bg-[#eaf0fb]",
      border: "border-[#1d3a6e]/20",
      text: "text-[#1d3a6e]",
    },
    {
      label: "4. MATCH",
      title: "Offer Sizing",
      desc: "Right-sized to typical restock need",
      bg: "bg-[#eaf0fb]",
      border: "border-[#1d3a6e]/20",
      text: "text-[#13213f]",
    },
  ];

  return (
    <div className="bg-white rounded-[14px] border border-slate-200 shadow-sm p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#c85a28] font-semibold">
            GOVERNANCE ARCHITECTURE
          </p>
          <h3 className="text-lg font-bold text-[#13213f]">
            KAIROS Decision Gateway Flow
          </h3>
        </div>
        <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#eaf0fb] text-[#1d3a6e] font-medium">
          Enforced in Code (gateway.py)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-stretch">
        {steps.map((s) => (
          <div
            key={s.label}
            className={`rounded-[14px] p-4 border ${s.bg} ${s.border} flex flex-col justify-between`}
          >
            <span className={`font-mono text-[10px] uppercase tracking-wider font-bold ${s.text}`}>
              {s.label}
            </span>
            <div className="mt-2">
              <div className="font-semibold text-sm text-[#13213f]">{s.title}</div>
              <div className="text-xs text-slate-600 mt-1">{s.desc}</div>
            </div>
          </div>
        ))}

        {/* Gateway Node */}
        <div className="rounded-[14px] p-4 border-2 border-[#13213f] bg-[#13213f] text-white flex flex-col justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#fdeee1] font-bold">
            5. GATEWAY
          </span>
          <div className="mt-2">
            <div className="font-semibold text-sm">Policy Check</div>
            <div className="text-xs text-slate-300 mt-1">
              moment &gt; 0.70 &amp; risk &gt; 0.60?
            </div>
          </div>
        </div>

        {/* Branch A & Branch B */}
        <div className="flex flex-col gap-2">
          <div className="rounded-[14px] p-3 border border-[#1f7a5c]/30 bg-[#e4f5ee] flex-1">
            <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f7a5c]">
              BRANCH A · AUTO_APPROVE
            </div>
            <div className="text-xs text-[#13213f] font-medium mt-1">
              Instant pre-approved offer + Gemini explanation
            </div>
          </div>
          <div className="rounded-[14px] p-3 border border-[#c85a28]/30 bg-[#fdeee1] flex-1">
            <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#c85a28]">
              BRANCH B · MANUAL_REVIEW
            </div>
            <div className="text-xs text-[#13213f] font-medium mt-1">
              Low-confidence risk routed to Manual Underwriting
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
