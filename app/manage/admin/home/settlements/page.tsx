"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import {
  getAdminSettlements,
  type AdminSettlementsDashboard,
} from "@/lib/api/admin-api";
import SettlementsHeader from "./components/SettlementsHeader";
import EligiblePayouts from "./components/EligiblePayouts";
import PayoutChart from "./components/PayoutChart";
import TransferHistory from "./components/TransferHistory";
import PartnersPayoutTable from "./components/PartnersPayoutTable";
import PaymentsPanel from "./components/PaymentsPanel";

export default function SettlementsPage() {
  const [data, setData] = useState<AdminSettlementsDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ledger" | "payments">("ledger");

  const loadSettlements = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const settlementData = await getAdminSettlements();
      setData(settlementData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch settlements",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadSettlements();
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 pb-12">
      <SettlementsHeader
        currency={data?.currency ?? "INR"}
        totalEligibleMinor={data?.header.totalEligibleMinor ?? "0"}
        updatedAt={data?.updatedAt ?? null}
      />

      {error ? (
        <div className="mx-8 mb-6 rounded-2xl border-[3px] border-rose-500/20 bg-rose-950/20 p-4 text-rose-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm font-semibold">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
          <button
            onClick={() => void loadSettlements()}
            className="flex items-center gap-2 rounded-lg border border-rose-300/20 px-3 py-2 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-8 mb-6">
        {/* Left Column */}
        <div className="lg:col-span-4">
          <EligiblePayouts
            currency={data?.currency ?? "INR"}
            cards={data?.cards}
            isLoading={isLoading}
          />
        </div>

        {/* Middle Column */}
        <div className="lg:col-span-4">
          <PayoutChart
            currency={data?.currency ?? "INR"}
            chart={data?.chart}
            isLoading={isLoading}
          />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4">
          <TransferHistory
            currency={data?.currency ?? "INR"}
            banks={data?.banks}
            updatedAt={data?.updatedAt ?? null}
            isLoading={isLoading}
          />
        </div>
      </div>

      <div className="mx-8 mb-6 flex w-fit border border-white/10 bg-black p-1">
        <button
          type="button"
          onClick={() => setActiveTab("ledger")}
          className={`cursor-pointer rounded-none px-5 py-3 text-xs font-bold ${
            activeTab === "ledger"
              ? "bg-white text-black"
              : "bg-black text-white hover:bg-white/10"
          }`}
        >
          Partner Settlement Ledger
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={`cursor-pointer rounded-none px-5 py-3 text-xs font-bold ${
            activeTab === "payments"
              ? "bg-white text-black"
              : "bg-black text-white hover:bg-white/10"
          }`}
        >
          Payments
        </button>
      </div>

      {activeTab === "ledger" ? (
        <PartnersPayoutTable
          currency={data?.currency ?? "INR"}
          groups={data?.partnerGroups ?? []}
          isLoading={isLoading}
          onChanged={loadSettlements}
        />
      ) : (
        <PaymentsPanel
          currency={data?.currency ?? "INR"}
          groups={data?.partnerGroups ?? []}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
