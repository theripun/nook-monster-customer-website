"use client";

import {
  Wallet,
  CheckCircle,
  Banknote,
  ShieldAlert,
  ArrowRightCircle,
} from "lucide-react";
import type { AdminSettlementsDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type EligiblePayoutsProps = {
  currency: string;
  cards?: AdminSettlementsDashboard["cards"];
  isLoading: boolean;
};

function shortMoney(amountMinor: string, currency: string) {
  const value = Number(amountMinor) / 100;
  if (!Number.isFinite(value))
    return formatMinorMoney({ amountMinor: "0", currency });
  if (Math.abs(value) >= 1000) {
    return `${new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 1,
    }).format(value / 1000)}k`;
  }
  return formatMinorMoney({ amountMinor, currency });
}

const emptyCards: AdminSettlementsDashboard["cards"] = {
  pendingPayouts: { count: 0, amountMinor: "0" },
  clearedToSend: { count: 0, amountMinor: "0" },
  totalEscrowFundsMinor: "0",
  reserveMinor: "0",
  availableForPayoutMinor: "0",
  statuses: {
    reviewing: { count: 0, amountMinor: "0" },
    onHold: { count: 0, amountMinor: "0" },
    scheduled: { count: 0, amountMinor: "0" },
    failed: { count: 0, amountMinor: "0" },
  },
};

export default function EligiblePayouts({
  currency,
  cards,
  isLoading,
}: EligiblePayoutsProps) {
  const data = cards ?? emptyCards;

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-medium">Eligible Payouts</h2>
        </div>

        <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-2 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View all
        </button>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {/* Top Row */}
        <div className="grid grid-cols-2 gap-3">
          {/* Payouts Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-center gap-4 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-white" />
                Pending Payouts
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  {isLoading ? "..." : data.pendingPayouts.count}
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  {formatMinorMoney({
                    amountMinor: data.pendingPayouts.amountMinor,
                    currency,
                  })}{" "}
                  total
                </span>
              </div>
            </div>

            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-[#fff]" />
                Cleared to Send
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  {isLoading ? "..." : data.clearedToSend.count}
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  {formatMinorMoney({
                    amountMinor: data.clearedToSend.amountMinor,
                    currency,
                  })}{" "}
                  ready
                </span>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-between gap-3 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <Banknote className="w-3.5 h-3.5 text-[#fff]" />
                Total Escrow Funds
              </div>
              <div className="text-white font-semibold text-sm">
                {formatMinorMoney({
                  amountMinor: data.totalEscrowFundsMinor,
                  currency,
                })}
              </div>
            </div>

            <div>
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-[#fff]" />
                PFR
              </div>
              <div className="text-[#009474] font-bold text-sm">
                {formatMinorMoney({ amountMinor: data.reserveMinor, currency })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#222]">
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <ArrowRightCircle className="w-3.5 h-3.5 text-[#fff]" />
                Available for Payout
              </div>
              <div className="text-white font-bold text-base">
                {formatMinorMoney({
                  amountMinor: data.availableForPayoutMinor,
                  currency,
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Status Summary */}
        <div className="bg-[#000] rounded-xl p-4 border-[3px] border-white/5 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-4 gap-2">
            {/* Reviewing */}
            <div className="flex flex-col justify-center">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Reviewing
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {isLoading ? "..." : data.statuses.reviewing.count}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                {shortMoney(data.statuses.reviewing.amountMinor, currency)}
              </span>
            </div>

            {/* On Hold */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                On Hold
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {isLoading ? "..." : data.statuses.onHold.count}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                {shortMoney(data.statuses.onHold.amountMinor, currency)}
              </span>
            </div>

            {/* Scheduled */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Scheduled
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {isLoading ? "..." : data.statuses.scheduled.count}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                {shortMoney(data.statuses.scheduled.amountMinor, currency)}
              </span>
            </div>

            {/* Failed */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Failed
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {isLoading ? "..." : data.statuses.failed.count}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                {shortMoney(data.statuses.failed.amountMinor, currency)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
