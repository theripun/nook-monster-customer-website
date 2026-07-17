"use client";

import {
  ArrowRightLeft,
  CheckCircle,
  PiggyBank,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

export default function TransfersOverview() {
  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-medium">Transfers Overview</h2>
        </div>

        <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-2 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View all
        </button>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {/* Top Row */}
        <div className="grid grid-cols-2 gap-3">
          {/* Orders Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-center gap-4 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-white" />
                Total Transfers
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  842
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  $342.5k paid
                </span>
              </div>
            </div>

            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-[#fff]" />
                Successful Cleared
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  815
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  $330.1k paid
                </span>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-between gap-3 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <PiggyBank className="w-3.5 h-3.5 text-[#fff]" />
                Total Paid This Month
              </div>
              <div className="text-white font-semibold text-sm">
                $342,500.00
              </div>
            </div>

            <div>
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-[#fff]" />
                Failed Transfers
              </div>
              <div className="text-[#009474] font-bold text-sm">
                $12,400.00
              </div>
            </div>

            <div className="pt-2 border-t border-[#222]">
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-[#fff]" />
                Our Platform Profit
              </div>
              <div className="text-white font-bold text-base">
                $68,500.00
              </div>
            </div>
          </div>
        </div>

        {/* Status Summary */}
        <div className="bg-[#000] rounded-xl p-4 border-[3px] border-white/5 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-4 gap-2">
            {/* Pending */}
            <div className="flex flex-col justify-center">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Pending
              </div>
              <div className="text-white font-bold text-sm mb-1.5">14</div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                $10.2k
              </span>
            </div>

            {/* Hold */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Hold
              </div>
              <div className="text-white font-bold text-sm mb-1.5">5</div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                $3.4k
              </span>
            </div>

            {/* Blocked */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Blocked
              </div>
              <div className="text-white font-bold text-sm mb-1.5">2</div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                $1.1k
              </span>
            </div>

            {/* Reversed */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Reversed
              </div>
              <div className="text-white font-bold text-sm mb-1.5">6</div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                $2.8k
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
