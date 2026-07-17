"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Plus,
  Landmark,
  ArrowRightLeft,
  Settings,
} from "lucide-react";
import type { AdminSettlementsDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type TransferHistoryProps = {
  currency: string;
  banks?: AdminSettlementsDashboard["banks"];
  updatedAt: string | null;
  isLoading: boolean;
};

function updatedLabel(updatedAt: string | null) {
  if (!updatedAt) return "Not loaded";
  return new Date(updatedAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TransferHistory({
  currency,
  banks,
  updatedAt,
  isLoading,
}: TransferHistoryProps) {
  const [showBalance, setShowBalance] = useState(true);
  const data = banks ?? {
    totalBalanceMinor: "0",
    activeCount: 0,
    primaryBankName: "Not connected",
    primaryAccountMask: "----",
  };

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-white text-lg font-medium mb-1">
              Total Banks & Balances
            </h2>
            <p className="text-[#666] text-xs leading-relaxed max-w-[200px]">
              Manage connected bank accounts and overall liquidity
            </p>
          </div>
          <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-3 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
            Manage
          </button>
        </div>

        <div className="mt-6 mb-8 flex flex-col gap-1.5">
          <div className="flex items-center justify-between w-full">
            <div className="text-[#fff] font-semibold text-[11px]">
              Total Bank Balance
            </div>
            <div className="text-[#fff] font-semibold text-[10px]">
              Last updated: {updatedLabel(updatedAt)}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-white text-[28px] font-semibold leading-none tracking-tight">
              {showBalance
                ? isLoading
                  ? "..."
                  : formatMinorMoney({
                      amountMinor: data.totalBalanceMinor,
                      currency,
                    })
                : "********"}
            </div>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="text-[#666] hover:text-white transition-colors mt-1 cursor-pointer"
            >
              {showBalance ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* AXIS BANK WIDGET */}
        <div className="bg-[#000] border-[3px] border-white/5 rounded-xl p-4 mb-2 mt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#000]/10 border-[2px] border-[#fff]/5 flex items-center justify-center">
                <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] border-b-[#009474]" />
              </div>
              <span className="text-[#fff] font-bold text-xs tracking-wide">
                {data.primaryBankName.toUpperCase()}
              </span>
            </div>
            <span className="text-[#fff] font-bold text-[10px] bg-[#000]/10 px-2 py-0.5 rounded-full border-3 border-[#fff]/5">
              Primary
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-[#888]">Account No.</span>
            <span className="text-white font-bold font-medium tracking-widest">
              •••• {data.primaryAccountMask}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-5 border-t border-white/5">
        <div className="flex items-center justify-between mb-5">
          <div className="text-[#888] text-[11px]">Total Connected Banks</div>
          <div className="flex items-center gap-2">
            <span className="text-[#009474] font-semibold text-sm">
              {data.activeCount} Active
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {/* Add Bank */}
          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <Plus className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Add</span>
          </div>

          {/* Accounts */}
          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <Landmark className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Banks</span>
          </div>

          {/* Transfer */}
          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <ArrowRightLeft className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Transfer</span>
          </div>

          {/* Settings */}
          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <Settings className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Settings</span>
          </div>
        </div>
      </div>
    </div>
  );
}
