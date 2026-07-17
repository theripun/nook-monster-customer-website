"use client";

import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Receipt, RotateCcw, Settings } from "lucide-react";
import { type AdminDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type SavingWalletProps = {
  data?: AdminDashboard["bankRefunds"];
  currency?: string;
};

export default function SavingWallet({ data, currency }: SavingWalletProps) {
  const [showBalance, setShowBalance] = useState(true);
  const bankBalanceMinor = data?.currentBankBalanceMinor || "0";
  const refundedMinor = data?.refundedMinor || "0";

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 mb-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h2 className="text-white text-lg font-medium mb-1">
            Bank & Refunds
          </h2>
          <p className="text-[#666] text-xs leading-relaxed max-w-[200px]">
            Current finance balance and refunded amount
          </p>
        </div>
        <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-3 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          Manage
        </button>
      </div>

      <div className="mt-6 mb-8 flex flex-col gap-1.5">
        <div className="flex items-center justify-between w-full">
          <div className="text-[#fff] font-semibold text-[11px]">
            Current Finance Balance
          </div>
          <div className="text-[#fff] font-semibold text-[10px]">
            This month
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-white text-[28px] font-semibold leading-none tracking-tight">
            {showBalance
              ? formatMinorMoney({
                  amountMinor: bankBalanceMinor,
                  currency: currency || "INR",
                })
              : "********"}
          </div>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="text-[#666] hover:text-white transition-colors mt-1 cursor-pointer"
            aria-label={showBalance ? "Hide balance" : "Show balance"}
          >
            {showBalance ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="pt-5 border-t border-white/5">
        <div className="flex items-center justify-between mb-5">
          <div className="text-[#888] text-[11px]">Refunds, Holds & Reversals</div>
          <span className="text-[#009474] font-semibold text-sm">
            -
            {formatMinorMoney({
              amountMinor: refundedMinor,
              currency: currency || "INR",
            })}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <RotateCcw className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Issue</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <AlertCircle className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Disputes</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button className="w-12 h-12 rounded-2xl bg-[#050505] border-[3px] border-white/5 flex items-center justify-center hover:bg-[#111] transition-colors group cursor-pointer">
              <Receipt className="w-5 h-5 text-[#888] group-hover:text-white transition-colors" />
            </button>
            <span className="text-[#666] text-[10px]">Receipts</span>
          </div>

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
