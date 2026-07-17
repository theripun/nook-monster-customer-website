"use client";

import { Building2, ArrowRight } from "lucide-react";

export default function BankAccounts() {
  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col justify-between relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#009474]/20 blur-[50px] rounded-full pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#97144D]/10 border-[3px] border-[#97144D]/20 flex items-center justify-center">
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-[#97144D]" />
            </div>
            <span className="text-[#fff] font-bold text-sm tracking-wide">AXIS BANK</span>
          </div>
          <span className="text-[#009474] font-bold text-xs bg-[#009474]/10 px-3 py-1 rounded-full border-[2px] border-[#009474]/20">Active</span>
        </div>

        <h3 className="text-[#888] text-xs font-bold uppercase tracking-wider mb-2">Platform Escrow Account</h3>
        <div className="text-white text-2xl font-bold tracking-tight mb-1">
          $1,245,890.00
        </div>
        <p className="text-[#666] text-xs font-medium mb-6">
          Available liquidity for partner payouts
        </p>

        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-[#888]">Account No.</span>
            <span className="text-white font-mono font-medium tracking-widest text-xs">•••• •••• •••• 8921</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-[#888]">IFSC Code</span>
            <span className="text-white font-mono font-medium text-xs">UTIB0001245</span>
          </div>
        </div>
      </div>

      <button className="w-full mt-6 py-3 bg-[#111] hover:bg-[#222] border-[3px] border-white/5 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer">
        Manage Bank Connections
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
