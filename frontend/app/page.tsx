"use client";

import React, { useEffect, useState } from "react";
import { JudgeDashboardView } from "./components/JudgeDashboardView";
import { MerchantAppView } from "./components/MerchantAppView";
import { MerchantScore, MerchantSignalResponse, SignalPoint } from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function HomePage() {
  const [view, setView] = useState<"merchant" | "judge">("merchant");
  const [merchants, setMerchants] = useState<MerchantScore[]>([]);
  const [selectedId, setSelectedId] = useState<string>("meera-store-001");
  const [series, setSeries] = useState<SignalPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMerchants() {
      try {
        const res = await fetch(`${API_BASE}/merchants`);
        if (!res.ok) throw new Error("Failed to fetch merchants from backend");
        const data: MerchantScore[] = await res.json();
        setMerchants(data);
        if (data.length > 0 && !data.some((m) => m.merchant_id === selectedId)) {
          setSelectedId(data[0].merchant_id);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to KAIROS backend"
        );
      } finally {
        setLoading(false);
      }
    }
    loadMerchants();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    async function loadSignal() {
      try {
        const res = await fetch(`${API_BASE}/merchants/${selectedId}/signal`);
        if (!res.ok) return;
        const data: MerchantSignalResponse = await res.json();
        setSeries(data.series_30d);
      } catch {
        // ignore transient signal fetch error
      }
    }
    loadSignal();
  }, [selectedId]);

  const handleAcceptOffer = async (merchantId: string) => {
    const res = await fetch(`${API_BASE}/merchants/${merchantId}/accept`, {
      method: "POST",
    });
    if (res.ok) {
      const updated: MerchantScore = await res.json();
      setMerchants((prev) =>
        prev.map((m) => (m.merchant_id === merchantId ? updated : m))
      );
    }
  };

  const selectedMerchant =
    merchants.find((m) => m.merchant_id === selectedId) ?? merchants[0];

  return (
    <div className="min-h-screen kairos-bg-grid text-[#13213f]">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#13213f] text-white flex items-center justify-center font-bold text-lg">
              K
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-[#13213f]">
                  KAIROS
                </h1>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-[#fdeee1] text-[#c85a28] font-semibold">
                  SYNTHETIC DEMO
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Credit that finds the moment, not the application.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-[12px] bg-slate-100 p-1">
            <button
              onClick={() => setView("merchant")}
              className={`px-4 py-1.5 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer ${
                view === "merchant"
                  ? "bg-[#13213f] text-white shadow-sm"
                  : "text-slate-600 hover:text-[#13213f]"
              }`}
            >
              Merchant App
            </button>
            <button
              onClick={() => setView("judge")}
              className={`px-4 py-1.5 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer ${
                view === "judge"
                  ? "bg-[#13213f] text-white shadow-sm"
                  : "text-slate-600 hover:text-[#13213f]"
              }`}
            >
              Judge / Internal Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {loading && (
          <div className="bg-white rounded-[14px] border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading KAIROS credit-moment engine...
          </div>
        )}

        {error && (
          <div className="bg-[#fdeee1] border border-[#c85a28]/30 rounded-[14px] p-6 text-sm text-[#13213f]">
            <strong>Backend Connection Error:</strong> {error}. Make sure FastAPI is
            running on <code>http://localhost:8000</code>.
          </div>
        )}

        {!loading && !error && selectedMerchant && (
          <>
            {view === "merchant" ? (
              <MerchantAppView
                merchants={merchants}
                selectedMerchant={selectedMerchant}
                series={series}
                onSelectMerchant={setSelectedId}
                onAcceptOffer={handleAcceptOffer}
              />
            ) : (
              <JudgeDashboardView
                merchants={merchants}
                onInspectInApp={(id) => {
                  setSelectedId(id);
                  setView("merchant");
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
