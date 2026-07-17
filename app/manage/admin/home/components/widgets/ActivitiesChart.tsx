"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMinorMoney } from "@/lib/money";

type OrderValuePoint = {
  name: string;
  value: number;
  today?: number;
  yesterday?: number;
  todayValueMinor?: string;
  yesterdayValueMinor?: string;
};

type ActivitiesChartProps = {
  points?: OrderValuePoint[];
  currency?: string;
};

function sumMinor(values: string[]) {
  return values.reduce(
    (total, value) => total + BigInt(value || "0"),
    BigInt(0),
  );
}

function minorToMajorNumber(value: bigint) {
  return Number(value) / 100;
}

function formatChartTick(value: number | string) {
  const amount = typeof value === "number" ? value : Number(value || 0);
  if (amount >= 100000) return `${Math.round(amount / 1000)}k`;
  if (amount >= 1000) return `${Math.round(amount / 100) / 10}k`;
  return `${Math.round(amount)}`;
}

export default function ActivitiesChart({
  points,
  currency,
}: ActivitiesChartProps) {
  const activeCurrency = currency || "INR";
  const rows = points ?? [];
  const todayValueMinor = sumMinor(
    rows.map((point) => point.todayValueMinor || "0"),
  );
  const yesterdayValueMinor = sumMinor(
    rows.map((point) => point.yesterdayValueMinor || "0"),
  );
  const todayOrders = rows.reduce(
    (total, point) => total + (point.today ?? point.value ?? 0),
    0,
  );
  const yesterdayOrders = rows.reduce(
    (total, point) => total + (point.yesterday ?? 0),
    0,
  );
  const totalValueMinor = todayValueMinor + yesterdayValueMinor;
  const valueDeltaMinor = todayValueMinor - yesterdayValueMinor;
  const todayShare =
    totalValueMinor > BigInt(0)
      ? Math.round((Number(todayValueMinor) / Number(totalValueMinor)) * 100)
      : 0;

  const chartData =
    rows.length > 0
      ? rows.map((point) => ({
          name: point.name,
          todayValue: minorToMajorNumber(BigInt(point.todayValueMinor || "0")),
          yesterdayValue: minorToMajorNumber(
            BigInt(point.yesterdayValueMinor || "0"),
          ),
          todayOrders: point.today ?? point.value ?? 0,
          yesterdayOrders: point.yesterday ?? 0,
        }))
      : [
          {
            name: "00:00",
            todayValue: 0,
            yesterdayValue: 0,
            todayOrders: 0,
            yesterdayOrders: 0,
          },
        ];

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-white text-lg font-medium">Order Value</h2>
        {/* <button className="text-[10px] font-semibold text-[#888] border border-[#222] px-3 py-1 rounded-full cursor-pointer hover:text-white hover:bg-[#111] transition-colors">
          View Orders
        </button> */}
      </div>

      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <div className="text-white text-2xl font-semibold leading-none">
            {formatMinorMoney({
              amountMinor: todayValueMinor.toString(),
              currency: activeCurrency,
            })}
          </div>
          <div className="text-[#888] text-xs mt-2">
            Today value from {todayOrders.toLocaleString()} orders
          </div>
        </div>
        <div
          className={`text-[10px] px-2 py-1 rounded-full font-semibold border-2 ${
            valueDeltaMinor >= BigInt(0)
              ? "text-[#fff] bg-[#000]/10 border-[#fff]/5"
              : "text-[#fff] bg-[#000]/10 border-[#fff]/5"
          }`}
        >
          {valueDeltaMinor > BigInt(0) ? "+" : ""}
          {formatMinorMoney({
            amountMinor: valueDeltaMinor.toString(),
            currency: activeCurrency,
          })}{" "}
          vs yesterday
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="text-[#777] text-[10px] font-semibold">
          {todayShare}% today share
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-white" />
            <span className="text-white">Today</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#333]" />
            <span className="text-[#888]">Yesterday</span>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[220px] flex flex-col gap-4">
        <div className="h-[156px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 0, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="orderToday" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ffc8ff" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id="orderYesterday"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#8cff00" stopOpacity={1.3} />
                  <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1a1a1a"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: "#555", fontSize: 10, fontWeight: 500 }}
                dy={10}
                tickLine={false}
                axisLine={false}
                interval={3}
              />
              <YAxis
                tick={{
                  fill: "#555",
                  fontSize: 10,
                  fontWeight: 500,
                }}
                dx={-10}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatChartTick}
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
                formatter={(value, name) => {
                  const amount =
                    typeof value === "number" ? value : Number(value || 0);
                  return [
                    formatMinorMoney({
                      amountMinor: Math.round(amount * 100).toString(),
                      currency: activeCurrency,
                    }),
                    String(name),
                  ];
                }}
              />
              <Area
                type="monotone"
                dataKey="todayValue"
                name="Today"
                stroke="#000000ff"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#orderToday)"
                activeDot={{
                  r: 6,
                  fill: "#000000ff",
                  stroke: "#000",
                  strokeWidth: 3,
                }}
              />
              <Area
                type="monotone"
                dataKey="yesterdayValue"
                name="Yesterday"
                stroke="#000000ff"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#orderYesterday)"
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

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#050505] border-[3px] border-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 text-[#888] text-[10px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-white" />
              Today
            </div>
            <div className="text-white text-sm font-semibold mt-2">
              {formatMinorMoney({
                amountMinor: todayValueMinor.toString(),
                currency: activeCurrency,
              })}
            </div>
            <div className="text-[#666] text-[10px] mt-1">
              {todayOrders.toLocaleString()} orders
            </div>
          </div>

          <div className="bg-[#050505] border-[3px] border-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 text-[#888] text-[10px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#333]" />
              Yesterday
            </div>
            <div className="text-white text-sm font-semibold mt-2">
              {formatMinorMoney({
                amountMinor: yesterdayValueMinor.toString(),
                currency: activeCurrency,
              })}
            </div>
            <div className="text-[#666] text-[10px] mt-1">
              {yesterdayOrders.toLocaleString()} orders
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
