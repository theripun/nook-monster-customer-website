import {
  Package,
  CheckCircle,
  TrendingDown,
  TrendingUp,
  PiggyBank,
} from "lucide-react";
import { type AdminDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

export default function OrdersOverview({
  data,
  currency,
}: {
  data?: AdminDashboard["ordersOverview"];
  currency?: string;
}) {
  const totalOrderValueMinor =
    data?.totalOrderValueMinor || data?.grossOrderValueMinor || "0";
  const deliveredOrders = data?.deliveredOrders ?? data?.successfulOrders ?? 0;
  const deliveredOrderValueMinor =
    data?.deliveredOrderValueMinor || data?.successfulOrderValueMinor || "0";
  const refundsHoldsReversalsMinor =
    data?.refundsHoldsReversalsMinor || data?.deductionsMinor || "0";
  const netFinanceValueMinor =
    data?.netFinanceValueMinor || data?.netProfitMinor || "0";

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-medium">Orders Overview</h2>
          {/* <p className="text-[#777] text-xs mt-1">
            Monthly order performance and fulfilment summary.
          </p> */}
        </div>

        {/* <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-2 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View all
        </button> */}
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {/* Top Row */}
        <div className="grid grid-cols-2 gap-3">
          {/* Orders Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-center gap-4 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-white" />
                Total Orders
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  {data?.totalOrders?.toLocaleString() || "0"}
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  {formatMinorMoney({
                    amountMinor: totalOrderValueMinor,
                    currency: currency || "INR",
                  })}
                </span>
              </div>
            </div>

            <div>
              <div className="text-[#888] text-[11px] mb-1.5 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-[#fff]" />
                Delivered Orders
              </div>

              <div className="flex flex-col items-start gap-1.5">
                <span className="text-white font-semibold text-lg leading-none">
                  {deliveredOrders.toLocaleString()}
                </span>
                <span className="text-[10px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-2 py-0.5 rounded-full font-medium">
                  {formatMinorMoney({
                    amountMinor: deliveredOrderValueMinor,
                    currency: currency || "INR",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-[#000] rounded-xl p-4 flex flex-col justify-between gap-3 border-[3px] border-white/5">
            <div>
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <PiggyBank className="w-3.5 h-3.5 text-[#fff]" />
                Total Order Value
              </div>
              <div className="text-white font-semibold text-sm">
                {formatMinorMoney({
                  amountMinor: totalOrderValueMinor,
                  currency: currency || "INR",
                })}
              </div>
            </div>

            <div>
              {/* <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-[#fff]" />
                Refunds, Holds & Reversals
              </div> */}
               <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-[#fff]" />
                RHR
              </div>
              <div className="text-[#fff] font-bold text-sm">
                -
                {formatMinorMoney({
                  amountMinor: refundsHoldsReversalsMinor,
                  currency: currency || "INR",
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#222]">
              <div className="text-[#888] text-[10px] mb-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-[#fff]" />
                Net Finance Value
              </div>
              <div className="text-white font-bold text-base">
                {formatMinorMoney({
                  amountMinor: netFinanceValueMinor,
                  currency: currency || "INR",
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Status Summary */}
        <div className="bg-[#000] rounded-xl p-4 border-[3px] border-white/5 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-4 gap-2">
            {/* Cancelled */}
            <div className="flex flex-col justify-center">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Cancelled
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {data?.cancelledOrders?.toLocaleString() || "0"}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                {formatMinorMoney({
                  amountMinor: data?.cancelledValueMinor || "0",
                  currency: currency || "INR",
                })}
              </span>
            </div>

            {/* Returned */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Returned
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {data?.returnedOrders?.toLocaleString() || "0"}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                --
              </span>
            </div>

            {/* Replaced */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Replaced
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {data?.replacedOrders?.toLocaleString() || "0"}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                --
              </span>
            </div>

            {/* Refunded */}
            <div className="flex flex-col justify-center border-l border-[#222] pl-3">
              <div className="text-[#888] text-[10px] mb-1.5 flex items-center gap-1">
                Refunded
              </div>
              <div className="text-white font-bold text-sm mb-1.5">
                {data?.refundedOrders?.toLocaleString() || "0"}
              </div>
              <span className="text-[9px] text-[#aaa] bg-[#050505] border-[3px] border-white/5 px-1.5 py-0.5 rounded-full self-start inline-block">
                --
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
