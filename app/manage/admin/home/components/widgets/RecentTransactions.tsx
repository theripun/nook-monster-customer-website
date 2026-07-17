"use client";

import { Gamepad2, Headphones, Laptop } from "lucide-react";
import { type AdminDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type TopProductsProps = {
  products?: AdminDashboard["topProducts"];
  currency?: string;
};

const PRODUCT_ICONS = [Laptop, Gamepad2, Headphones];

export default function TopProducts({ products, currency }: TopProductsProps) {
  const rows = products ?? [];

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-white text-lg font-medium">Top Bought Products</h2>
        <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-3 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View all
        </button>
      </div>
      <p className="text-[#666] text-xs mb-6">
        Most popular items this month
      </p>

      <div className="flex flex-col gap-4 flex-1 justify-center">
        {rows.length === 0 ? (
          <div className="text-[#666] text-sm py-8 text-center">
            No product data available.
          </div>
        ) : (
          rows.map((product, index) => {
            const Icon = PRODUCT_ICONS[index % PRODUCT_ICONS.length];
            return (
              <div
                key={product.id}
                className="flex items-center justify-between p-3 bg-[#000] border-[3px] border-white/5 rounded-xl transition-colors hover:bg-[#111] cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#050505] border-[3px] border-white/5">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold">
                      {product.name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 text-[#fff] font-semibold text-[11px]">
                      <span>
                        {product.country} - {product.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[#009474] text-sm font-bold">
                    {formatMinorMoney({
                      amountMinor: product.revenueMinor,
                      currency: currency || "INR",
                    })}
                  </span>
                  <span className="text-[10px] text-[#fff] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-semibold">
                    {product.sold.toLocaleString()} sold
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
