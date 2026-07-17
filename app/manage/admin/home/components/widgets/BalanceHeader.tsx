import { Calendar, Download, ArrowUpRight, ArrowDownLeft, MoveHorizontal, RefreshCcw, SendHorizontal, Timeline, NonBinary, Share } from "lucide-react";
import { useState, useEffect } from "react";
import { formatMinorMoney } from "@/lib/money";
import { getAdminPlatformRevenue, type AdminDashboard, type AdminDashboardSettlementRequest } from "@/lib/api/admin-api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BalanceHeader({
  data,
  settlementRequests,
  onApproveSettlementRequest,
}: {
  data?: AdminDashboard | null;
  settlementRequests?: AdminDashboardSettlementRequest[];
  onApproveSettlementRequest?: (financialId: string, input: { feeMinor: string; reason: string }) => Promise<void>;
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);

  const [revenue, setRevenue] = useState<{ minor: string; currency: string } | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        const result = await getAdminPlatformRevenue();
        if (result) {
          setRevenue({ minor: result.platformRevenueMinor, currency: result.currency });
          setLastUpdated(new Date());
        }
      } catch (e) {
        // silently fail and retry next interval
      }
    };

    fetchRevenue(); // Fetch immediately on mount
    const interval = setInterval(fetchRevenue, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (req: AdminDashboardSettlementRequest) => {
    if (!onApproveSettlementRequest) return;
    setApproving(req.financialId);
    try {
      await onApproveSettlementRequest(req.financialId, {
        feeMinor: req.suggestedFeeMinor,
        reason: "Admin approved early settlement",
      });
    } finally {
      setApproving(null);
    }
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-8 mt-6 px-8">
        <div>
          <h1 className="text-2xl font-semibold text-white mb-20">Dashboard</h1>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-[40px] font-bold text-white tracking-tight leading-none">
              {formatMinorMoney({ amountMinor: revenue?.minor || data?.header?.platformRevenueMinor || "0", currency: revenue?.currency || "INR" })}
            </span>
          </div>
          <p className="text-[#fff] font-medium text-xs">
            Total lifetime platform revenue from cleared orders • Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : 'just now'}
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
              <Share className="w-4 h-4 stroke-[3]" />
              Move Money
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-[#000] border-3 border-[#fff]/5 cursor-pointer hover:bg-[#1a1a1a]/30 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors relative"
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              Settlement Request
              {settlementRequests && settlementRequests.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                  {settlementRequests.length}
                </span>
              )}
            </button>
            <Link href="/manage/admin/home/settlements" className="flex items-center gap-2 bg-[#009474]/40 cursor-pointer hover:bg-[#009474]/80 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors">
              Transfer
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#000] border-[3px] border-white/5 w-full max-w-2xl max-h-[80vh] overflow-y-auto" style={{ borderRadius: 0 }}>
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Settlement Requests</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              {!settlementRequests || settlementRequests.length === 0 ? (
                <p className="text-gray-400 text-sm">No pending requests.</p>
              ) : (
                settlementRequests.map((req) => (
                  <div key={req.financialId} className="bg-[#000] border border-white/10 p-4" style={{ borderRadius: 0 }}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-white font-medium">{req.partnerName}</h3>
                        <p className="text-[#888] text-xs mt-1">Requested early settlement for order: {req.orderId}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">
                          {formatMinorMoney({ amountMinor: req.netMinor, currency: req.currency })}
                        </div>
                        <div className="text-red-400 text-xs mt-1">
                          Fee: -{formatMinorMoney({ amountMinor: req.suggestedFeeMinor, currency: req.currency })}
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-white/5">
                      <div className="text-[#888] text-xs">
                        Reason: {req.reason}
                      </div>
                      <button
                        onClick={() => handleApprove(req)}
                        disabled={approving === req.financialId}
                        className="bg-[#009474] text-white px-4 py-1.5 text-xs font-medium disabled:opacity-50"
                        style={{ borderRadius: 0 }}
                      >
                        {approving === req.financialId ? "Approving..." : "Approve & Deduct Fee"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
