"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    approveAdminReturn,
    completeAdminReturnRefund,
    getAdminReturns,
    rejectAdminReturn,
} from "@/lib/api/admin-api";
import { Check, Loader2, RefreshCw, RotateCcw, Search, X } from "lucide-react";

const STATUSES = ["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED", "REFUNDED"];

export default function AdminReturnsPage() {
    const [returns, setReturns] = useState<any[]>([]);
    const [status, setStatus] = useState("ALL");
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [drafts, setDrafts] = useState<Record<string, { fee: string; note: string; rejectReason: string }>>({});

    const fetchReturns = useCallback(async (showLoader = false) => {
        if (showLoader) setIsLoading(true);
        else setIsRefreshing(true);
        setError("");
        try {
            const res = await getAdminReturns(status);
            setReturns(res.data || []);
        } catch (err: any) {
            setError(err.message || "Failed to load returns.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [status]);

    useEffect(() => {
        fetchReturns(true);
        const interval = window.setInterval(() => {
            if (document.visibilityState === "visible") fetchReturns(false);
        }, 5000);
        return () => window.clearInterval(interval);
    }, [fetchReturns]);

    const filteredReturns = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return returns;
        return returns.filter((item) => [
            item.order_number,
            item.store_order_number,
            item.buyer_name,
            item.buyer_email,
            item.product_title,
            item.reason,
            item.status,
        ].filter(Boolean).join(" ").toLowerCase().includes(q));
    }, [returns, search]);

    const updateDraft = (id: string, patch: Partial<{ fee: string; note: string; rejectReason: string }>) => {
        setDrafts((current) => ({
            ...current,
            [id]: { ...(current[id] || { fee: "", note: "", rejectReason: "" }), ...patch },
        }));
    };

    const runAction = async (id: string, action: () => Promise<any>) => {
        setActiveId(id);
        setError("");
        try {
            await action();
            await fetchReturns(false);
        } catch (err: any) {
            setError(err.message || "Action failed.");
        } finally {
            setActiveId(null);
        }
    };

    const formatPrice = (value: any) => `₹ ${new Intl.NumberFormat("en-IN").format(Number(value || 0))}`;
    const formatDate = (value: string) => value ? new Intl.DateTimeFormat("en-IN", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value)) : "-";

    return (
        <div className="min-h-screen bg-black text-white p-8">
            <div className="mb-8 flex flex-col xl:flex-row xl:items-end justify-between gap-5">
                <div>
                 
                    <h1 className="text-2xl font-semibold text-white">Returns</h1>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search returns"
                            className="h-11 w-full sm:w-80 bg-[#050505] border border-white/10 pl-10 pr-4 text-sm outline-none focus:border-white"
                        />
                    </div>
                    <button
                        onClick={() => fetchReturns(false)}
                        disabled={isRefreshing}
                        className="h-11 border border-white/10 px-4 text-sm font-bold text-white hover:border-white disabled:opacity-50"
                    >
                        <RefreshCw className={`inline w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
                {STATUSES.map((item) => (
                    <button
                        key={item}
                        onClick={() => setStatus(item)}
                        className={`border px-4 py-2 text-xs font-black ${status === item ? "bg-white text-black border-white" : "bg-transparent text-neutral-400 border-white/10 hover:text-white hover:border-white/40"}`}
                    >
                        {labelStatus(item)}
                    </button>
                ))}
            </div>

            {error && <div className="mb-5 border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</div>}

            {isLoading ? (
                <div className="border border-white/10 py-24 flex items-center justify-center text-neutral-500">
                    <Loader2 className="w-6 h-6 animate-spin mr-3" />
                    Loading returns
                </div>
            ) : (
                <div className="border border-white/10 overflow-hidden">
                    <div className="hidden lg:grid grid-cols-[1fr_1fr_1.2fr_0.75fr_0.7fr_1.4fr] bg-[#090909] border-b border-white/10 px-5 py-4 text-[11px] uppercase tracking-wide font-black text-neutral-500">
                        <div>Order</div>
                        <div>Buyer</div>
                        <div>Item</div>
                        <div>Refund</div>
                        <div>Status</div>
                        <div>Action</div>
                    </div>
                    <div className="divide-y divide-white/10">
                        {filteredReturns.length === 0 ? (
                            <div className="p-12 text-center text-neutral-500">No returns found.</div>
                        ) : filteredReturns.map((item) => {
                            const draft = drafts[item.id] || { fee: "", note: "", rejectReason: "" };
                            const busy = activeId === item.id;
                            return (
                                <div key={item.id} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1.2fr_0.75fr_0.7fr_1.4fr] gap-5 lg:gap-0 px-5 py-5 items-start bg-black">
                                    <div>
                                        <div className="text-sm font-black">{item.order_number}</div>
                                        <div className="mt-1 text-xs text-neutral-500">{item.store_order_number}</div>
                                        <div className="mt-2 text-xs text-neutral-600">{formatDate(item.requested_at)}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold">{item.buyer_name || "Customer"}</div>
                                        <div className="mt-1 text-xs text-neutral-500">{item.buyer_email}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold">{item.product_title}</div>
                                        <div className="mt-1 text-xs text-neutral-500">Qty {item.quantity}</div>
                                        <div className="mt-3 border border-white/10 bg-[#050505] p-3 text-xs leading-relaxed text-neutral-300">{item.reason}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-black">{formatPrice(item.requested_refund_amount)}</div>
                                        <div className="mt-1 text-xs text-neutral-500">Fee {formatPrice(item.refund_fee_amount)}</div>
                                        {item.approved_refund_amount && <div className="mt-1 text-xs text-neutral-400">Approved {formatPrice(item.approved_refund_amount)}</div>}
                                    </div>
                                    <div>
                                        <span className={`inline-flex border px-3 py-1 text-[11px] font-black ${statusTone(item.status)}`}>{labelStatus(item.status)}</span>
                                    </div>
                                    <div>
                                        {item.status === "PENDING_REVIEW" && (
                                            <div className="space-y-2">
                                                <div className="grid grid-cols-[96px_1fr] gap-2">
                                                    <input
                                                        value={draft.fee}
                                                        onChange={(event) => updateDraft(item.id, { fee: event.target.value })}
                                                        placeholder="Fee"
                                                        type="number"
                                                        min="0"
                                                        className="h-10 bg-[#050505] border border-white/10 px-3 text-sm outline-none focus:border-white"
                                                    />
                                                    <input
                                                        value={draft.note}
                                                        onChange={(event) => updateDraft(item.id, { note: event.target.value })}
                                                        placeholder="Fee reason shown to buyer"
                                                        className="h-10 bg-[#050505] border border-white/10 px-3 text-sm outline-none focus:border-white"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-[1fr_auto_auto] gap-2">
                                                    <input
                                                        value={draft.rejectReason}
                                                        onChange={(event) => updateDraft(item.id, { rejectReason: event.target.value })}
                                                        placeholder="Reject reason"
                                                        className="h-10 bg-[#050505] border border-white/10 px-3 text-sm outline-none focus:border-white"
                                                    />
                                                    <button
                                                        disabled={busy}
                                                        onClick={() => {
                                                            const feeAmount = Number(draft.fee || 0);
                                                            if (feeAmount > 0 && draft.note.trim().length < 10) {
                                                                setError("Add a clear fee reason before approving with a return fee.");
                                                                return;
                                                            }
                                                            runAction(item.id, () => approveAdminReturn(item.id, { feeAmount, adminNote: draft.note }));
                                                        }}
                                                        className="h-10 bg-white text-black px-3 text-xs font-black disabled:opacity-50"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        disabled={busy}
                                                        onClick={() => runAction(item.id, () => rejectAdminReturn(item.id, draft.rejectReason || "Return request rejected"))}
                                                        className="h-10 border border-red-900 text-red-300 px-3 text-xs font-black hover:bg-red-950/40 disabled:opacity-50"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {item.status === "APPROVED" && (
                                            <button
                                                disabled={busy}
                                                onClick={() => runAction(item.id, () => completeAdminReturnRefund(item.id))}
                                                className="h-10 bg-white text-black px-4 text-xs font-black disabled:opacity-50"
                                            >
                                                Complete Refund
                                            </button>
                                        )}
                                        {!["PENDING_REVIEW", "APPROVED"].includes(item.status) && (
                                            <div className="text-xs text-neutral-500">{item.admin_note || "No action available."}</div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function labelStatus(status: string) {
    return status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function statusTone(status: string) {
    switch (status) {
        case "APPROVED":
            return "border-emerald-900 bg-emerald-950/50 text-emerald-300";
        case "REJECTED":
            return "border-red-900 bg-red-950/50 text-red-300";
        case "REFUNDED":
            return "border-blue-900 bg-blue-950/50 text-blue-300";
        default:
            return "border-white/10 bg-white/5 text-neutral-300";
    }
}
