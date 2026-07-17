"use client";

import { useEffect, useCallback, useState } from "react";
import {
    BUYER_EVENTS_URL,
    cancelOrderItem,
    createBuyerOrderComplaint,
    downloadBuyerOrderReceipt,
    getBuyerOrders,
    requestOrderItemReturn,
    submitOrderItemFeedback,
} from "@/lib/api/buyer-api";
import Footer from "@/components/main/footer";
import Link from "next/link";
import {
    Package, Clock, CheckCircle2, XCircle, ArrowLeft, Loader2, Truck,
    MapPin, Home, ChevronDown, Search, ReceiptText, RotateCcw, MessageSquare,
    RefreshCw
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";

export default function MyOrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
    const [returnModal, setReturnModal] = useState<any | null>(null);
    const [cancelModal, setCancelModal] = useState<any | null>(null);
    const [complaintModal, setComplaintModal] = useState<any | null>(null);
    const [feedbackModal, setFeedbackModal] = useState<any | null>(null);
    const [actionReason, setActionReason] = useState("");
    const [feedbackRating, setFeedbackRating] = useState<number>(5);
    const [actionError, setActionError] = useState("");
    const [isSubmittingAction, setIsSubmittingAction] = useState(false);
    const [downloadingReceiptId, setDownloadingReceiptId] = useState<string | null>(null);
    const [receiptError, setReceiptError] = useState("");

    const fetchOrders = useCallback(async (showLoader = false) => {
        if (showLoader) setIsLoading(true);
        else setIsRefreshing(true);
        try {
            const res = await getBuyerOrders();
            if (res?.success) {
                setOrders(res.data?.orders || []);
                setLastUpdatedAt(new Date());
            }
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            if (showLoader) setIsLoading(false);
            else setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders(true);

        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                fetchOrders(false);
            }
        }, 15000);

        let events: EventSource | null = null;
        if (typeof EventSource !== 'undefined') {
            events = new EventSource(BUYER_EVENTS_URL, { withCredentials: true });
            const refreshFromEvent = () => fetchOrders(false);
            events.addEventListener('order.cancelled', refreshFromEvent);
            events.addEventListener('complaint.created', refreshFromEvent);
            events.addEventListener('complaint.updated', refreshFromEvent);
            events.onerror = () => {
                events?.close();
                events = null;
            };
        }

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchOrders(false);
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.clearInterval(interval);
            events?.close();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchOrders]);

    const formatPrice = (price: number) => new Intl.NumberFormat('en-IN').format(price || 0);

    const formatDate = (dateString: string) => new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    }).format(new Date(dateString));

    const formatDateTime = (dateString: string) => new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(dateString));

    const getStatusLabel = (status: string, statusLabel?: string) => {
        if (statusLabel) return statusLabel;
        switch (status) {
            case 'confirmed': return "Order Confirmed";
            case 'payment_pending': return "Pending Payment";
            case 'payment_failed': return "Payment Failed";
            case 'cancelled': return "Cancelled";
            case 'packed': return "Packed";
            case 'shipped': return "Shipped";
            case 'in_transit': return "In Transit";
            case 'out_for_delivery': return "Out for Delivery";
            case 'delivered': return "Delivered";
            default: return "Processing";
        }
    };

    const getStatusTone = (status: string) => {
        switch (status) {
            case 'delivered': return "bg-black text-white border-black";
            case 'out_for_delivery':
            case 'in_transit':
            case 'shipped': return "bg-neutral-900 text-white border-neutral-900";
            case 'payment_pending':
            case 'packed':
            case 'processing':
            case 'confirmed': return "bg-white text-black border-neutral-300";
            case 'cancelled':
            case 'payment_failed': return "bg-red-50 text-red-700 border-red-200";
            default: return "bg-neutral-100 text-neutral-700 border-neutral-200";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'delivered': return CheckCircle2;
            case 'payment_pending': return Clock;
            case 'cancelled':
            case 'payment_failed': return XCircle;
            case 'out_for_delivery': return MapPin;
            case 'shipped':
            case 'in_transit': return Truck;
            default: return Package;
        }
    };

    const getStepIcon = (key: string) => {
        switch (key) {
            case 'ordered': return Package;
            case 'packed': return CheckCircle2;
            case 'shipped':
            case 'in_transit': return Truck;
            case 'out_for_delivery': return MapPin;
            case 'delivered': return Home;
            default: return Package;
        }
    };

    const getShipmentLabel = (status?: string) => {
        switch (status) {
            case 'NOT_REQUIRED':
            case 'AWAITING_PARTNER_ACCEPTANCE':
                return 'Order confirmed';
            case 'AWAITING_PACKING':
                return 'Preparing order';
            case 'PACKING':
                return 'Packing';
            case 'PACKED':
            case 'READY_TO_SHIP':
            case 'AWAITING_PICKUP_REQUEST':
            case 'PICKUP_EMERGENCY':
                return 'Packed';
            case 'SHIPPED':
                return 'Shipped';
            case 'IN_TRANSIT':
                return 'In transit';
            case 'OUT_FOR_DELIVERY':
                return 'Out for delivery';
            case 'DELIVERED':
                return 'Delivered';
            case 'CANCELLED':
                return 'Cancelled';
            default:
                return 'Processing';
        }
    };

    const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled' && o.status !== 'payment_failed');
    const historyOrders = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled' || o.status === 'payment_failed');
    const visibleOrders = (activeTab === 'active' ? activeOrders : historyOrders).filter(order => {
        const haystack = [
            order.order_number,
            order.status_label,
            order.status,
            order.shipping_address?.full_name,
            ...(order.items || []).map((item: any) => item.product_title),
        ].filter(Boolean).join(" ").toLowerCase();
        return haystack.includes(searchTerm.toLowerCase());
    });
    const totalSpent = orders.reduce((sum, order) => sum + Number(order.grand_total || 0), 0);
    const totalItems = orders.reduce((sum, order) => sum + Number(order.total_quantity || order.items?.length || 0), 0);

    const openReturnModal = (order: any, item: any) => {
        setActionReason("");
        setActionError("");
        setCancelModal(null);
        setComplaintModal(null);
        setFeedbackModal(null);
        setReturnModal({ orderId: order.id, itemId: item.id, title: item.product_title });
    };

    const openCancelModal = (order: any, item: any) => {
        setActionReason("");
        setActionError("");
        setReturnModal(null);
        setComplaintModal(null);
        setFeedbackModal(null);
        setCancelModal({ orderId: order.id, itemId: item.id, title: item.product_title });
    };

    const openComplaintModal = (order: any, item: any) => {
        setActionReason("");
        setActionError("");
        setReturnModal(null);
        setCancelModal(null);
        setFeedbackModal(null);
        setComplaintModal({
            storeOrderId: item.store_order_id,
            title: item.product_title,
            cancellationReason: item.cancellation_reason,
        });
    };

    const openFeedbackModal = (order: any, item: any) => {
        setActionReason(item.feedback?.feedback || "");
        setFeedbackRating(item.feedback?.rating || 5);
        setActionError("");
        setReturnModal(null);
        setCancelModal(null);
        setComplaintModal(null);
        setFeedbackModal({ orderId: order.id, itemId: item.id, title: item.product_title, existing: item.feedback });
    };

    const closeActionModal = () => {
        if (isSubmittingAction) return;
        setReturnModal(null);
        setCancelModal(null);
        setComplaintModal(null);
        setFeedbackModal(null);
        setActionReason("");
        setActionError("");
    };

    const submitReturn = async () => {
        if (!returnModal) return;
        if (actionReason.trim().length < 8) {
            setActionError("Please add a clear return reason.");
            return;
        }
        setIsSubmittingAction(true);
        setActionError("");
        const res = await requestOrderItemReturn(returnModal.orderId, returnModal.itemId, actionReason.trim());
        setIsSubmittingAction(false);
        if (!res?.success) {
            setActionError(res?.message || "Return request failed.");
            return;
        }
        closeActionModal();
        fetchOrders(false);
    };

    const submitComplaint = async () => {
        if (!complaintModal) return;
        if (actionReason.trim().length < 10) {
            setActionError("Please add a clear complaint message.");
            return;
        }
        setIsSubmittingAction(true);
        setActionError("");
        const res = await createBuyerOrderComplaint(
            complaintModal.storeOrderId,
            "Cancelled order complaint",
            actionReason.trim(),
        );
        setIsSubmittingAction(false);
        if (!res?.success) {
            setActionError(res?.message || "Complaint submit failed.");
            return;
        }
        closeActionModal();
        fetchOrders(false);
    };

    const downloadReceipt = async (order: any) => {
        setDownloadingReceiptId(order.id);
        setReceiptError("");
        const res = await downloadBuyerOrderReceipt(order.id);
        setDownloadingReceiptId(null);
        if (!res?.success || !res.blob) {
            setReceiptError(res?.message || "Receipt download failed.");
            return;
        }
        const url = window.URL.createObjectURL(res.blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = res.filename || `nook-receipt-${order.order_number || order.id}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(url);
    };

    const submitFeedback = async () => {
        if (!feedbackModal) return;
        if (actionReason.trim().length < 5) {
            setActionError("Please write a little more feedback.");
            return;
        }
        setIsSubmittingAction(true);
        setActionError("");
        const res = await submitOrderItemFeedback(feedbackModal.orderId, feedbackModal.itemId, {
            feedback: actionReason.trim(),
            rating: feedbackRating,
        });
        setIsSubmittingAction(false);
        if (!res?.success) {
            setActionError(res?.message || "Feedback submit failed.");
            return;
        }
        closeActionModal();
        fetchOrders(false);
    };

    const submitCancel = async () => {
        if (!cancelModal) return;
        setIsSubmittingAction(true);
        setActionError("");
        const res = await cancelOrderItem(cancelModal.orderId, cancelModal.itemId, actionReason.trim() || "Cancelled by buyer");
        setIsSubmittingAction(false);
        if (!res?.success) {
            setActionError(res?.message || "Cancellation failed.");
            return;
        }
        closeActionModal();
        fetchOrders(false);
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <div className="flex-1 max-w-[1180px] w-full mx-auto px-4 md:px-8 pt-10 pb-28">
                <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <Link href="/account/profile" className="inline-flex items-center text-sm font-medium text-neutral-500 hover:text-black transition-colors mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Profile
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight text-[#111]">Orders</h1>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="h-10 border border-neutral-200 bg-white px-3 flex items-center gap-2 text-xs text-neutral-600">
                            <span className={`w-2 h-2 bg-black ${isRefreshing ? 'animate-pulse' : ''}`}></span>
                            <span>Live</span>
                            {lastUpdatedAt && (
                                <span className="text-neutral-400">
                                    {lastUpdatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                            )}
                            <button
                                onClick={() => fetchOrders(false)}
                                disabled={isRefreshing}
                                className="ml-1 text-neutral-500 hover:text-black disabled:opacity-40"
                                aria-label="Refresh orders"
                            >
                                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                        <div className="relative">
                            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Search orders or items"
                                className="h-10 w-full sm:w-[280px] border border-neutral-200 bg-white pl-9 pr-4 text-sm text-black outline-none focus:border-black"
                            />
                        </div>
                    </div>
                </div>

                {receiptError && (
                    <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                        {receiptError}
                    </div>
                )}

                <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-3">
                    <SummaryTile label="Total Orders" value={orders.length} />
                    <SummaryTile label="Active" value={activeOrders.length} />
                    <SummaryTile label="Items Bought" value={totalItems} />
                    <SummaryTile label="Total Value" value={`₹ ${formatPrice(totalSpent)}`} />
                </div>

                <div className="mb-6 flex items-center justify-between gap-4 border border-neutral-200 bg-neutral-50 px-4">
                    <div className="flex items-center gap-6">
                        <TabButton active={activeTab === 'active'} onClick={() => setActiveTab('active')} label="Active Orders" count={activeOrders.length} />
                        <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="Order History" count={historyOrders.length} />
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 text-neutral-400">
                        <Loader2 className="w-8 h-8 animate-spin mb-4" />
                        <p>Loading your orders...</p>
                    </div>
                ) : visibleOrders.length === 0 ? (
                    <EmptyState activeTab={activeTab} />
                ) : (
                    <div className="border border-neutral-200 overflow-hidden bg-white">
                        <div className="hidden md:grid grid-cols-[1.35fr_1fr_0.7fr_0.85fr_1fr_44px] bg-neutral-950 border-b border-neutral-900 px-6 py-4 text-[11px] uppercase tracking-wide font-bold text-neutral-400">
                            <div>Order</div>
                            <div>Date</div>
                            <div>Items</div>
                            <div>Total</div>
                            <div>Status</div>
                            <div></div>
                        </div>

                        <div className="divide-y divide-neutral-100">
                            {visibleOrders.map((order, idx) => {
                                const isExpanded = expandedOrderId === order.id;
                                const StatusIcon = getStatusIcon(order.status);
                                return (
                                    <div key={order.id} className="bg-white">
                                        <button
                                            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                            className={`w-full text-left transition-all ${isExpanded ? 'bg-neutral-50' : 'bg-white hover:bg-neutral-50'}`}
                                        >
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                transition={{ delay: idx * 0.03, duration: 0.2 }}
                                                className={`grid grid-cols-1 md:grid-cols-[1.35fr_1fr_0.7fr_0.85fr_1fr_44px] gap-4 md:gap-0 px-5 md:px-6 py-5 items-center ${isExpanded ? 'relative z-10 bg-neutral-50' : ''}`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-3">
                                                        <div className="hidden sm:flex w-10 h-10 bg-neutral-100 border border-neutral-200 items-center justify-center shrink-0">
                                                            <Package className="w-4 h-4 text-black" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-sm font-bold text-black">{order.order_number}</div>
                                                            <div className="text-xs text-neutral-500 mt-1 truncate">
                                                                {(order.items || []).slice(0, 2).map((item: any) => item.product_title).join(", ")}
                                                                {(order.items || []).length > 2 ? ` +${order.items.length - 2} more` : ""}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="md:hidden text-[10px] uppercase font-bold text-neutral-400 mb-1">Date</div>
                                                    <div className="text-sm text-neutral-800">{formatDate(order.placed_at)}</div>
                                                    <div className="text-xs text-neutral-500 mt-1">{formatDateTime(order.placed_at).split(',').slice(-1)[0]?.trim()}</div>
                                                </div>
                                                <div>
                                                    <div className="md:hidden text-[10px] uppercase font-bold text-neutral-400 mb-1">Items</div>
                                                    <div className="text-sm text-black font-medium">{order.total_quantity || order.items?.length || 0}</div>
                                                </div>
                                                <div>
                                                    <div className="md:hidden text-[10px] uppercase font-bold text-neutral-400 mb-1">Total</div>
                                                    <div className="text-sm font-bold text-black">₹ {formatPrice(order.grand_total)}</div>
                                                </div>
                                                <div>
                                                    <span className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold ${getStatusTone(order.status)}`}>
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        {getStatusLabel(order.status, order.status_label)}
                                                    </span>
                                                </div>
                                                <div className="flex md:justify-end">
                                                    <div className={`w-9 h-9 border flex items-center justify-center transition-colors ${isExpanded ? 'border-black bg-black' : 'border-neutral-200 bg-white'}`}>
                                                        <ChevronDown className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180 text-white' : 'text-neutral-400'}`} />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0, scale: 0.98 }}
                                                    animate={{ height: "auto", opacity: 1, scale: 1 }}
                                                    exit={{ height: 0, opacity: 0, scale: 0.98 }}
                                                    transition={{ duration: 0.22, ease: "easeOut" }}
                                                    className="overflow-hidden bg-white"
                                                >
                                                    <OrderDetails
                                                        order={order}
                                                        formatPrice={formatPrice}
                                                        formatDate={formatDate}
                                                        getStepIcon={getStepIcon}
                                                        getShipmentLabel={getShipmentLabel}
                                                        onDownloadReceipt={downloadReceipt}
                                                        downloadingReceiptId={downloadingReceiptId}
                                                        onReturnItem={openReturnModal}
                                                        onCancelItem={openCancelModal}
                                                        onComplaintItem={openComplaintModal}
                                                        onFeedbackItem={openFeedbackModal}
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
            {(returnModal || cancelModal || complaintModal) && (
                <ActionReasonPanel
                    title={returnModal ? "Request return" : complaintModal ? "Complain about cancellation" : "Cancel item"}
                    itemTitle={(returnModal || cancelModal || complaintModal).title}
                    reason={actionReason}
                    setReason={setActionReason}
                    error={actionError}
                    isSubmitting={isSubmittingAction}
                    onClose={closeActionModal}
                    onSubmit={returnModal ? submitReturn : complaintModal ? submitComplaint : submitCancel}
                    submitLabel={returnModal ? "Send return request" : complaintModal ? "Send complaint" : "Cancel item"}
                    helper={returnModal
                        ? "Add the reason clearly. If the issue is from our side, you will receive a full refund. If a return fee applies, we will show the reason before approving the refund."
                        : complaintModal
                            ? `Tell us what went wrong. Cancellation reason: ${complaintModal.cancellationReason || "No reason provided."}`
                        : "You can cancel only before packing starts."}
                />
            )}
            {feedbackModal && (
                <FeedbackPanel
                    itemTitle={feedbackModal.title}
                    feedback={actionReason}
                    setFeedback={setActionReason}
                    rating={feedbackRating}
                    setRating={setFeedbackRating}
                    error={actionError}
                    isSubmitting={isSubmittingAction}
                    onClose={closeActionModal}
                    onSubmit={submitFeedback}
                    submitLabel={feedbackModal.existing ? "Update feedback" : "Send feedback"}
                />
            )}
            <Footer />
        </div>
    );
}

function OrderDetails({ order, formatPrice, formatDate, getStepIcon, getShipmentLabel, onDownloadReceipt, downloadingReceiptId, onReturnItem, onCancelItem, onComplaintItem, onFeedbackItem }: any) {
    const canDownloadReceipt = order.status === 'delivered';

    return (
        <div className="border-t border-neutral-100 bg-white px-5 md:px-8 py-8">
            {order.status !== 'cancelled' && order.status !== 'payment_failed' && (
                <div className="mb-8 border border-neutral-200 bg-white p-6">
                    <ProgressTimeline order={order} getStepIcon={getStepIcon} />
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-bold text-black">Items</h2>
                        {canDownloadReceipt && (
                            <button
                                onClick={() => onDownloadReceipt(order)}
                                disabled={downloadingReceiptId === order.id}
                                className="inline-flex items-center gap-2 border border-neutral-200 px-4 py-2 text-xs font-bold text-black hover:border-black disabled:opacity-50"
                            >
                                {downloadingReceiptId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ReceiptText className="w-4 h-4" />}
                                Download Receipt
                            </button>
                        )}
                    </div>

                    <div className="space-y-3">
                        {order.items?.map((item: any) => (
                            <div key={item.id} className="flex gap-4 border border-neutral-200 bg-white p-4">
                                <div className="relative w-24 h-24 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-50">
                                    {item.image_url ? (
                                        <Image src={item.image_url} alt={item.product_title} fill className="object-cover" />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <Package className="w-6 h-6 text-neutral-300" />
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <Link href={`/shop/product/${item.handle}`}>
                                        <h3 className="text-sm font-bold text-black hover:underline truncate">{item.product_title}</h3>
                                    </Link>
                                    {item.selected_options_snapshot && Object.keys(item.selected_options_snapshot).length > 0 && (
                                        <p className="text-xs text-neutral-600 mt-1">
                                            {Object.entries(item.selected_options_snapshot).map(([k, v]) => `${k}: ${v}`).join(" | ")}
                                        </p>
                                    )}
                                    <div className="text-xs text-neutral-500 mt-2">Qty {item.quantity} • ₹ {formatPrice(item.unit_final_price)}</div>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Link href={`/shop/product/${item.handle}`}>
                                            <button className="bg-black text-white text-xs font-bold px-4 py-2 hover:bg-neutral-800">
                                                Reorder
                                            </button>
                                        </Link>
                                        {order.status === 'delivered' ? (
                                            item.return?.can_request ? (
                                            <button
                                                onClick={() => onReturnItem(order, item)}
                                                className="inline-flex items-center gap-1.5 border border-neutral-200 text-black text-xs font-bold px-4 py-2 hover:border-black"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" />
                                                Return
                                            </button>
                                            ) : null
                                        ) : order.status !== 'cancelled' ? (
                                            item.cancellation?.can_cancel ? (
                                            <button
                                                onClick={() => onCancelItem(order, item)}
                                                className="border border-neutral-200 text-black text-xs font-bold px-4 py-2 hover:border-black"
                                            >
                                                Cancel
                                            </button>
                                            ) : null
                                        ) : null}
                                        <button
                                            onClick={() => onFeedbackItem(order, item)}
                                            className="inline-flex items-center gap-1.5 border border-neutral-200 text-black text-xs font-bold px-4 py-2 hover:border-black"
                                        >
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            {item.feedback ? "Edit Feedback" : "Feedback"}
                                        </button>
                                        {(order.status === 'cancelled' || item.item_status === 'CANCELLED') && item.store_order_id && !item.complaint && (
                                            <button
                                                onClick={() => onComplaintItem(order, item)}
                                                className="inline-flex items-center gap-1.5 border border-red-200 text-red-700 text-xs font-bold px-4 py-2 hover:border-red-500"
                                            >
                                                <MessageSquare className="w-3.5 h-3.5" />
                                                Complain
                                            </button>
                                        )}
                                    </div>
                                    {(order.status === 'cancelled' || item.item_status === 'CANCELLED') && (
                                        <div className="mt-3 border border-red-100 bg-red-50 p-3 text-xs text-red-900">
                                            <p className="font-bold">Cancellation reason</p>
                                            <p className="mt-1">{item.cancellation_reason || "No cancellation reason was provided."}</p>
                                        </div>
                                    )}
                                    {item.complaint && (
                                        <div className="mt-3 border border-neutral-100 bg-neutral-50 p-3 text-xs text-neutral-600">
                                            <p>
                                                Complaint: <span className="font-bold text-black">{humanizeStatus(item.complaint.status)}</span>
                                            </p>
                                            <p className="mt-1 text-neutral-700">{item.complaint.message}</p>
                                            {item.complaint.admin_response && (
                                                <p className="mt-2">
                                                    Here's our response: <span className="font-bold text-black">{item.complaint.admin_response}</span>
                                                </p>
                                            )}
                                        </div>
                                    )}
                                    {item.feedback && (
                                        <div className="mt-3 border border-neutral-100 bg-neutral-50 p-3 text-xs text-neutral-600">
                                            <p className="font-bold text-black">Your feedback {item.feedback.rating ? `(${item.feedback.rating}/5)` : ""}</p>
                                            <p className="mt-1 text-neutral-700">{item.feedback.feedback}</p>
                                        </div>
                                    )}
                                    {item.return?.existing_request && (
                                        <div className="mt-3 border border-neutral-100 bg-neutral-50 p-3 text-xs text-neutral-600">
                                            <p>
                                                Return request: <span className="font-bold text-black">{humanizeStatus(item.return.existing_request.status)}</span>
                                            </p>
                                            {Number(item.return.existing_request.refund_fee_amount || 0) > 0 && (
                                                <div className="mt-2 space-y-1">
                                                    <p>
                                                        Return fee: <span className="font-bold text-black">₹ {formatPrice(item.return.existing_request.refund_fee_amount)}</span>
                                                    </p>
                                                    <p>
                                                        Fee reason: <span className="text-black">{item.return.existing_request.admin_note || "Fee applied after return review."}</span>
                                                    </p>
                                                    {item.return.existing_request.approved_refund_amount !== null && (
                                                        <p>
                                                            Refund after fee: <span className="font-bold text-black">₹ {formatPrice(item.return.existing_request.approved_refund_amount)}</span>
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {!item.cancellation?.can_cancel && item.cancellation?.reason && !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(item.item_status) && (
                                        <p className="mt-3 text-xs text-neutral-500">{item.cancellation.reason}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <aside className="space-y-4">
                    <div className="border border-neutral-200 bg-white p-5">
                        <h3 className="text-sm font-bold text-black mb-4">Delivery Address</h3>
                        {order.shipping_address ? (
                            <div className="text-sm text-neutral-700 leading-relaxed">
                                <p className="font-bold text-black">{order.shipping_address.full_name}</p>
                                <p>{order.shipping_address.address_line_1}</p>
                                {order.shipping_address.address_line_2 && <p>{order.shipping_address.address_line_2}</p>}
                                <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}</p>
                                <p>{order.shipping_address.country}</p>
                                {order.shipping_address.phone_number && <p className="mt-2 text-neutral-500">Phone: {order.shipping_address.phone_number}</p>}
                            </div>
                        ) : (
                            <p className="text-sm text-neutral-500">No delivery address available.</p>
                        )}
                    </div>

                    {order.progress?.store_groups?.length > 0 && (
                        <div className="border border-neutral-200 bg-white p-5">
                            <h3 className="text-sm font-bold text-black mb-4">Shipment Details</h3>
                            <div className="space-y-3">
                                {order.progress.store_groups.map((group: any) => (
                                    <div key={group.id} className="bg-neutral-50 border border-neutral-100 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-xs font-bold text-black">{group.store_order_number}</div>
                                                <div className="text-xs text-neutral-600 mt-1">{getShipmentLabel(group.shipping_status)}</div>
                                            </div>
                                            {group.tracking_url && (
                                                <a href={group.tracking_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-black underline">
                                                    Track
                                                </a>
                                            )}
                                        </div>
                                        {(group.courier_provider || group.tracking_number) && (
                                            <div className="mt-3 text-xs text-neutral-500 space-y-1">
                                                <p>Courier: {[group.courier_provider, group.tracking_number].filter(Boolean).join(' • ')}</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}

function humanizeStatus(status?: string) {
    if (!status) return "";
    return status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function ActionReasonPanel({ title, itemTitle, reason, setReason, error, isSubmitting, onClose, onSubmit, submitLabel, helper }: any) {
    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
            <div className="w-full max-w-lg bg-white border border-neutral-300 p-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-black">{title}</h2>
                        <p className="mt-1 text-sm text-neutral-500">{itemTitle}</p>
                    </div>
                    <button onClick={onClose} disabled={isSubmitting} className="border border-neutral-200 px-3 py-1 text-sm font-bold text-black hover:border-black disabled:opacity-50">
                        Close
                    </button>
                </div>
                <p className="mt-5 text-sm text-neutral-600">{helper}</p>
                <textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    rows={5}
                    placeholder="Write the reason"
                    className="mt-4 w-full border border-neutral-200 p-3 text-sm text-black outline-none focus:border-black"
                />
                {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
                <div className="mt-5 flex justify-end gap-3">
                    <button onClick={onClose} disabled={isSubmitting} className="border border-neutral-200 px-4 py-2 text-sm font-bold text-black hover:border-black disabled:opacity-50">
                        Cancel
                    </button>
                    <button onClick={onSubmit} disabled={isSubmitting} className="bg-black px-4 py-2 text-sm font-bold text-white hover:bg-neutral-800 disabled:opacity-50">
                        {isSubmitting ? "Submitting..." : submitLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

function FeedbackPanel({ itemTitle, feedback, setFeedback, rating, setRating, error, isSubmitting, onClose, onSubmit, submitLabel }: any) {
    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
            <div className="w-full max-w-lg bg-white border border-neutral-300 p-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-black">Product feedback</h2>
                        <p className="mt-1 text-sm text-neutral-500">{itemTitle}</p>
                    </div>
                    <button onClick={onClose} disabled={isSubmitting} className="border border-neutral-200 px-3 py-1 text-sm font-bold text-black hover:border-black disabled:opacity-50">
                        Close
                    </button>
                </div>
                <div className="mt-5">
                    <div className="text-xs font-bold uppercase tracking-wide text-neutral-400 mb-2">Rating</div>
                    <div className="grid grid-cols-5 border border-neutral-200">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                onClick={() => setRating(value)}
                                className={`h-10 text-sm font-bold border-r border-neutral-200 last:border-r-0 ${rating === value ? "bg-black text-white" : "bg-white text-black hover:bg-neutral-50"}`}
                            >
                                {value}
                            </button>
                        ))}
                    </div>
                </div>
                <textarea
                    value={feedback}
                    onChange={(event) => setFeedback(event.target.value)}
                    rows={5}
                    placeholder="Write your feedback"
                    className="mt-4 w-full border border-neutral-200 p-3 text-sm text-black outline-none focus:border-black"
                />
                {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
                <div className="mt-5 flex justify-end gap-3">
                    <button onClick={onClose} disabled={isSubmitting} className="border border-neutral-200 px-4 py-2 text-sm font-bold text-black hover:border-black disabled:opacity-50">
                        Cancel
                    </button>
                    <button onClick={onSubmit} disabled={isSubmitting} className="bg-black px-4 py-2 text-sm font-bold text-white hover:bg-neutral-800 disabled:opacity-50">
                        {isSubmitting ? "Submitting..." : submitLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ProgressTimeline({ order, getStepIcon }: any) {
    const steps = order.progress?.steps?.length
        ? order.progress.steps
        : [
            { key: 'ordered', label: 'Ordered', completed: true, active: order.status === 'confirmed' || order.status === 'processing' },
            { key: 'shipped', label: 'Shipped', completed: ['shipped', 'out_for_delivery', 'delivered'].includes(order.status), active: order.status === 'shipped' },
            { key: 'out_for_delivery', label: 'Out for delivery', completed: ['out_for_delivery', 'delivered'].includes(order.status), active: order.status === 'out_for_delivery' },
            { key: 'delivered', label: 'Delivered', completed: order.status === 'delivered', active: order.status === 'delivered' },
        ];

    const totalSegments = Math.max(1, steps.length - 1);
    const activeIndex = steps.findIndex((step: any) => step.active);
    const completedIndex = Math.max(0, steps.filter((step: any) => step.completed).length - 1);
    const effectiveIndex = activeIndex >= 0 ? activeIndex : completedIndex;
    const progressPercent = order.status === 'delivered'
        ? 100
        : Math.min(100, (effectiveIndex / totalSegments) * 100 + (50 / totalSegments));

    return (
        <div className="pb-10 pt-2">
            <div className="relative flex items-center justify-between w-full">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-neutral-100 z-0"></div>
                <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-black z-0 transition-all duration-700"
                    style={{ width: `${progressPercent}%` }}
                ></div>

                {steps.map((step: any) => {
                    const Icon = getStepIcon(step.key);
                    return (
                        <div key={step.label} className="relative z-10 flex flex-col items-center">
                            <div className={`w-10 h-10 border-2 flex items-center justify-center transition-all ${step.active ? 'border-black' : ''} ${step.completed ? 'bg-black border-black text-white' : 'bg-white border-neutral-200 text-neutral-300'}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <span className={`absolute top-14 text-[12px] font-bold whitespace-nowrap ${step.completed ? 'text-black' : 'text-neutral-400'}`}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
    return (
        <button onClick={onClick} className={`py-4 text-sm font-bold transition-colors relative ${active ? 'text-black' : 'text-neutral-500 hover:text-black'}`}>
            {label}
            <span className={`ml-2 inline-flex items-center justify-center px-2 py-0.5 text-[10px] ${active ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'}`}>
                {count}
            </span>
            {active && <div className="absolute bottom-[-1px] left-0 w-full h-[2px] bg-black"></div>}
        </button>
    );
}

function SummaryTile({ label, value }: { label: string; value: any }) {
    return (
        <div className="border border-neutral-200 bg-white p-4">
            <div className="text-[11px] uppercase tracking-wide font-bold text-neutral-400">{label}</div>
            <div className="mt-2 text-xl font-bold text-black">{value}</div>
        </div>
    );
}

function EmptyState({ activeTab }: { activeTab: 'active' | 'history' }) {
    return (
        <div className="bg-white p-16 text-center border border-neutral-200">
            <div className="w-20 h-20 bg-neutral-50 flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-neutral-300" />
            </div>
            <h3 className="text-xl font-semibold text-[#111] mb-2">No orders found</h3>
            <p className="text-neutral-500 mb-8 max-w-md mx-auto">
                {activeTab === 'active'
                    ? "You don't have any active orders right now."
                    : "You haven't completed any orders yet."}
            </p>
            <Link href="/explore" className="inline-flex items-center justify-center bg-black text-white px-8 py-3 font-medium hover:bg-neutral-800 transition-colors">
                Start Shopping
            </Link>
        </div>
    );
}
