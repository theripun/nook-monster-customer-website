"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { type AdminDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type TopSellersProps = {
  sellers?: AdminDashboard["topSellers"];
  currency?: string;
};

export default function TopSellers({ sellers, currency }: TopSellersProps) {
  const rows = sellers ?? [];

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-white text-lg font-medium">Top Sellers</h2>
        <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-3 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View all
        </button>
      </div>
      <p className="text-[#666] text-xs mb-6">
        Highest performing merchants this month
      </p>

      <div className="flex flex-col gap-4 flex-1 justify-center">
        {rows.length === 0 ? (
          <div className="text-[#666] text-sm py-8 text-center">
            No seller data available.
          </div>
        ) : (
          rows.map((seller) => (
            <div
              key={seller.id}
              className="flex items-center justify-between p-3 bg-[#000] border-[3px] border-white/5 rounded-xl transition-colors hover:bg-[#111] cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-black font-bold text-sm bg-white">
                  {seller.initials || seller.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">
                    {seller.name}
                  </div>
                  <div className="text-[#888] text-[11px] mt-0.5">
                    {seller.store}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <span className="text-white text-sm font-bold">
                  {formatMinorMoney({
                    amountMinor: seller.revenueMinor,
                    currency: currency || "INR",
                  })}
                </span>
                <div className="flex items-center gap-1 text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-semibold">
                  {seller.isUp ? (
                    <TrendingUp className="w-3 h-3 text-[#009474]" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-[#f44336]" />
                  )}
                  {seller.sales.toLocaleString()} orders
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
