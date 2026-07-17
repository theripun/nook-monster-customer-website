import { Calendar, Download, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { formatMinorMoney } from "@/lib/money";

type SettlementsHeaderProps = {
  currency: string;
  totalEligibleMinor: string;
  updatedAt: string | null;
};

function updatedLabel(updatedAt: string | null) {
  if (!updatedAt) return "Not loaded yet";
  return new Date(updatedAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function SettlementsHeader({
  currency,
  totalEligibleMinor,
  updatedAt,
}: SettlementsHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-8 mt-6 px-8">
      <div>
        <h1 className="text-2xl font-semibold text-white mb-20">
          Settlements & Transfers
        </h1>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-[40px] font-bold text-white tracking-tight leading-none">
            {formatMinorMoney({ amountMinor: totalEligibleMinor, currency })}
          </span>

          {/* Eye Icon (Hidden balance toggle mock) */}
          <button className="ml-2 text-[#fff] cursor-pointer hover:text-white transition-colors">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
          </button>
        </div>
        <p className="text-[#fff] font-medium text-xs">
          Total eligible payouts pending for partners • Updated{" "}
          {updatedLabel(updatedAt)}
        </p>
      </div>

      <div className="flex flex-col items-end gap-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#000] border-3 border-[#fff]/5 cursor-pointer rounded-full px-3 py-2 text-[#fff] font-semibold text-xs">
            <Calendar className="w-3.5 h-3.5 mr-2 text-[#fff] stroke-[3]" />
            05/05/2024 - 05/06/2024
          </div>
          <button className="bg-[#000] border-3 border-[#fff]/5 p-2 rounded-full cursor-pointer text-[#fff] hover:text-white transition-colors">
            <Download className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-[#000] border-3 border-[#fff]/5 cursor-pointer hover:bg-[#1a1a1a]/30 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors">
            <CheckCircle2 className="w-4 h-4 stroke-[3]" />
            Approve All
          </button>
          <button className="flex items-center gap-2 bg-[#009474]/40 cursor-pointer hover:bg-[#009474]/80 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors">
            Process Payouts
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
