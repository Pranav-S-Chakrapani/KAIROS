"use client";

import React from "react";
import { SignalPoint } from "../types";

interface CashFlowChartProps {
  series: SignalPoint[];
  baseline30d: number;
}

export function CashFlowChart({ series, baseline30d }: CashFlowChartProps) {
  if (!series || series.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-slate-400">
        No settlement data available
      </div>
    );
  }

  const width = 320;
  const height = 160;
  const padX = 12;
  const padY = 18;

  const values = series.map((p) => p.qr_settlement_inr);
  const maxVal = Math.max(...values, baseline30d) * 1.1;
  const minVal = Math.min(...values, baseline30d) * 0.85;
  const range = Math.max(1, maxVal - minVal);

  const getX = (idx: number) =>
    padX + (idx / Math.max(1, series.length - 1)) * (width - padX * 2);
  const getY = (val: number) =>
    height - padY - ((val - minVal) / range) * (height - padY * 2);

  const points = series.map((p, i) => `${getX(i)},${getY(p.qr_settlement_inr)}`).join(" ");
  const areaPoints = `${getX(0)},${height - padY} ${points} ${getX(series.length - 1)},${height - padY}`;
  const baselineY = getY(baseline30d);

  // Find contiguous dip indices for highlight band
  const dipIndices = series
    .map((p, i) => (p.is_engineered_dip ? i : -1))
    .filter((i) => i !== -1);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-40 overflow-visible"
        role="img"
        aria-label="30-day QR settlement cash-flow chart"
      >
        <defs>
          <linearGradient id="kairosLineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d3a6e" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1d3a6e" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Highlight band for dip days */}
        {dipIndices.length > 0 && (
          <g>
            <rect
              x={getX(dipIndices[0]) - 6}
              y={padY - 6}
              width={
                Math.max(
                  14,
                  getX(dipIndices[dipIndices.length - 1]) - getX(dipIndices[0]) + 12
                )
              }
              height={height - padY * 2 + 12}
              rx={6}
              fill="#fdeee1"
              stroke="#c85a28"
              strokeOpacity={0.25}
              strokeWidth={1}
            />
            <text
              x={getX(dipIndices[0]) - 2}
              y={padY + 6}
              fontSize="8.5"
              fontWeight="700"
              fill="#c85a28"
              fontFamily="var(--font-mono), monospace"
            >
              DIP
            </text>
          </g>
        )}

        {/* Gradient area under line */}
        <polygon fill="url(#kairosLineGrad)" points={areaPoints} />

        {/* 30-day baseline */}
        <line
          x1={padX}
          y1={baselineY}
          x2={width - padX}
          y2={baselineY}
          stroke="#1d3a6e"
          strokeDasharray="4 4"
          strokeWidth={1.2}
          opacity={0.55}
        />

        {/* Cash-flow polyline */}
        <polyline
          fill="none"
          stroke="#1d3a6e"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />

        {/* Dip dots */}
        {series.map((p, i) =>
          p.is_engineered_dip ? (
            <circle
              key={p.date}
              cx={getX(i)}
              cy={getY(p.qr_settlement_inr)}
              r={4}
              fill="#c85a28"
              stroke="#ffffff"
              strokeWidth={1.5}
            />
          ) : null
        )}
      </svg>

      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 px-1">
        <span>{series[0]?.date.slice(5)}</span>
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#1d3a6e] inline-block" />
            30d Avg (₹{Math.round(baseline30d).toLocaleString("en-IN")})
          </span>
          {dipIndices.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[#c85a28] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#c85a28] inline-block" />
              Pre-restock dip
            </span>
          )}
        </span>
        <span>{series[series.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  );
}
