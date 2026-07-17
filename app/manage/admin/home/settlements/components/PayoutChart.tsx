"use client";

import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { AdminSettlementsDashboard } from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

const EMPTY_DATA = [
  { name: "Mon", payouts: 4000 },
  { name: "Tue", payouts: 3000 },
  { name: "Wed", payouts: 5000 },
  { name: "Thu", payouts: 2780 },
  { name: "Fri", payouts: 8900 },
  { name: "Sat", payouts: 1390 },
  { name: "Sun", payouts: 3490 },
];

type PayoutChartProps = {
  currency: string;
  chart?: AdminSettlementsDashboard["chart"];
  isLoading: boolean;
};

export default function PayoutChart({
  currency,
  chart,
  isLoading,
}: PayoutChartProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("This Week");
  const options = ["This Week", "Last Week", "This Month"];
  const points =
    chart?.points ?? EMPTY_DATA.map((point) => ({ ...point, payouts: 0 }));

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-white text-lg font-medium mb-1">Payout Volume</h2>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-white">
              {isLoading
                ? "..."
                : formatMinorMoney({
                    amountMinor: chart?.totalMinor ?? "0",
                    currency,
                  })}
            </span>
            <span className="text-[#009474] text-xs font-bold flex items-center bg-[#009474]/10 px-2 py-0.5 rounded-full border border-[#009474]/20">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />{" "}
              {chart?.changePercent ?? 0}%
            </span>
          </div>
        </div>

        <div className="relative z-20">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 bg-[#000] border-3 border-[#fff]/5 text-[#fff] hover:bg-[#000] font-semibold transition-colors text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer"
          >
            {selected}
            <ChevronDown className="w-3.5 h-3.5 text-[#888]" />
          </button>

          {isOpen && (
            <div className="absolute right-0 top-full mt-1 w-32 bg-[#000] border-3 border-[#fff]/5 rounded-lg shadow-xl overflow-hidden">
              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setSelected(option);
                    setIsOpen(false);
                  }}
                  className={`w-full font-semibold text-left px-3 py-2 text-xs transition-colors hover:bg-[#222] ${selected === option ? "text-white bg-[#1a1a1a]" : "text-[#888]"}`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={points}
            margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ffc8ff" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#1a1a1a"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#555", fontSize: 10, fontWeight: 500 }}
              dy={10}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0a0a0a",
                border: "1px solid #222",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              }}
              itemStyle={{ color: "#fff", fontWeight: 600 }}
              labelStyle={{
                color: "#888",
                marginBottom: "4px",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="payouts"
              stroke="#000000ff"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorValue)"
              activeDot={{
                r: 6,
                fill: "#000000ff",
                stroke: "#000",
                strokeWidth: 3,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
