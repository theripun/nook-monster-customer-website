"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminFeedbacks } from "@/lib/api/admin-api";
import { ImageIcon, Loader2, MessageSquare, RefreshCw, Search, Star } from "lucide-react";
import Image from "next/image";

export default function AdminFeedbacksPage() {
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchFeedbacks = useCallback(async (showLoader = false) => {
        if (showLoader) setIsLoading(true);
        else setIsRefreshing(true);
        setError("");
        try {
            const res = await getAdminFeedbacks();
            setFeedbacks(res.data || []);
        } catch (err: any) {
            setError(err.message || "Failed to load feedbacks.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchFeedbacks(true);
        const interval = window.setInterval(() => {
            if (document.visibilityState === "visible") fetchFeedbacks(false);
        }, 5000);
        return () => window.clearInterval(interval);
    }, [fetchFeedbacks]);

    const visibleFeedbacks = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return feedbacks;
        return feedbacks.filter((item) => [
            item.order_number,
            item.buyer_name,
            item.buyer_email,
            item.product_title,
            item.store_name,
            item.partner_name,
            item.feedback,
        ].filter(Boolean).join(" ").toLowerCase().includes(q));
    }, [feedbacks, search]);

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
                    <h1 className="text-2xl font-semibold text-white">Feedbacks</h1>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search customer, product, partner"
                            className="h-11 w-full sm:w-96 bg-[#050505] border border-white/10 pl-10 pr-4 text-sm outline-none focus:border-white"
                        />
                    </div>
                    <button
                        onClick={() => fetchFeedbacks(false)}
                        disabled={isRefreshing}
                        className="h-11 border border-white/10 px-4 text-sm font-bold text-white hover:border-white disabled:opacity-50"
                    >
                        <RefreshCw className={`inline w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {error && <div className="mb-5 border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</div>}

            {isLoading ? (
                <div className="border border-white/10 py-24 flex items-center justify-center text-neutral-500">
                    <Loader2 className="w-6 h-6 animate-spin mr-3" />
                    Loading feedbacks
                </div>
            ) : (
                <div className="border border-white/10 overflow-hidden">
                    <div className="hidden lg:grid grid-cols-[0.9fr_1.2fr_1.1fr_1.1fr_1.4fr] bg-[#090909] border-b border-white/10 px-5 py-4 text-[11px] uppercase tracking-wide font-black text-neutral-500">
                        <div>Customer</div>
                        <div>Product</div>
                        <div>Partner</div>
                        <div>Order</div>
                        <div>Feedback</div>
                    </div>
                    <div className="divide-y divide-white/10">
                        {visibleFeedbacks.length === 0 ? (
                            <div className="p-12 text-center text-neutral-500">No feedback found.</div>
                        ) : visibleFeedbacks.map((item) => (
                            <div key={item.id} className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.2fr_1.1fr_1.1fr_1.4fr] gap-5 lg:gap-0 px-5 py-5 items-start bg-black">
                                <div>
                                    <div className="text-sm font-black">{item.buyer_name || "Customer"}</div>
                                    <div className="mt-1 text-xs text-neutral-500">{item.buyer_email || item.buyer_phone}</div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="relative w-14 h-14 border border-white/10 bg-[#050505] shrink-0">
                                        {item.product_image_url ? (
                                            <Image src={item.product_image_url} alt={item.product_title} fill className="object-cover" />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center text-neutral-700">
                                                <ImageIcon className="w-5 h-5" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold">{item.product_title}</div>
                                        <div className="mt-1 text-xs text-neutral-500">SKU {item.sku || "-"}</div>
                                        <div className="mt-1 text-xs text-neutral-500">Qty {item.quantity} • {formatPrice(item.line_total)}</div>
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm font-bold">{item.store_name}</div>
                                    <div className="mt-1 text-xs text-neutral-500">{item.partner_name || "Partner"}</div>
                                    <div className="mt-1 text-xs text-neutral-600">{item.partner_email || item.partner_phone}</div>
                                </div>
                                <div>
                                    <div className="text-sm font-black">{item.order_number}</div>
                                    <div className="mt-1 text-xs text-neutral-500">{formatDate(item.updated_at)}</div>
                                </div>
                                <div>
                                    <div className="mb-2 inline-flex items-center gap-1 border border-white/10 bg-white/5 px-2 py-1 text-xs font-black text-white">
                                        <Star className="w-3 h-3" />
                                        {item.rating || "-"} / 5
                                    </div>
                                    <div className="border border-white/10 bg-[#050505] p-3 text-sm leading-relaxed text-neutral-200">
                                        {item.feedback}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
