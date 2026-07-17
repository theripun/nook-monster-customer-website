"use client";

import React, { useState } from "react";
import {
  Package, MapPin, User, Phone, Mail, Truck,
  ChevronDown, ChevronUp, Building, Save, X, Check, Edit
} from "lucide-react";
import { OrderData } from "./OrderCard";
import { updateTrackingInfo, markAsDelivered, markOutForDelivery, cancelStoreOrder } from "@/lib/api/admin-api";
import ConfirmModal from "./ConfirmModal";
import { useToast } from "./Toast";

interface AdvancedShipmentTabProps {
  orders: OrderData[];
  onRefresh: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  SHIPPED: "bg-green-950 text-white border-green-500/20",
  IN_TRANSIT: "bg-purple-950 text-white border-purple-500/20",
  OUT_FOR_DELIVERY: "bg-cyan-950 text-white border-cyan-500/20",
  DELIVERED: "bg-green-950 text-white border-green-500/20",
  CANCELLED: "bg-red-950 text-white border-red-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  SHIPPED: "Shipped",
  IN_TRANSIT: "In Transit",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

function AdvancedShipmentCard({ order, onRefresh }: { order: OrderData; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [showEditTracking, setShowEditTracking] = useState<string | null>(null);
  const [trackingFormData, setTrackingFormData] = useState({ courierProvider: '', trackingNumber: '', trackingUrl: '' });
  const [loading, setLoading] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; type: 'cancel' | 'deliver' | 'out_for_delivery'; storeOrderId: string }>({ isOpen: false, type: 'cancel', storeOrderId: '' });
  const { addToast } = useToast();

  const statusKey = order.shippingStatus || "SHIPPED";
  const statusLabel = STATUS_LABELS[statusKey] || statusKey;
  const statusColor = STATUS_COLORS[statusKey] || "bg-white/5 text-white border-white/10";

  const handleSaveTrackingInfo = async (storeOrderId: string) => {
    setLoading(storeOrderId);
    try {
      await updateTrackingInfo(
        storeOrderId,
        trackingFormData.courierProvider || undefined,
        trackingFormData.trackingNumber || undefined,
        trackingFormData.trackingUrl || undefined
      );
      setShowEditTracking(null);
      addToast({ type: 'success', message: 'Tracking info updated successfully!' });
      onRefresh();
    } catch (err) {
      console.error(err);
      addToast({ type: 'error', message: 'Failed to update tracking info' });
    } finally {
      setLoading(null);
    }
  };

  const handleConfirmMarkAsDelivered = async () => {
    setLoading(confirmModal.storeOrderId);
    try {
      await markAsDelivered(confirmModal.storeOrderId);
      addToast({ type: 'success', message: 'Order marked as delivered!' });
      setConfirmModal({ isOpen: false, type: 'deliver', storeOrderId: '' });
      onRefresh();
    } catch (err) {
      console.error(err);
      addToast({ type: 'error', message: 'Failed to mark as delivered' });
    } finally {
      setLoading(null);
    }
  };

  const handleConfirmMarkOutForDelivery = async () => {
    setLoading(confirmModal.storeOrderId);
    try {
      await markOutForDelivery(confirmModal.storeOrderId);
      addToast({ type: 'success', message: 'Order marked as out for delivery!' });
      setConfirmModal({ isOpen: false, type: 'out_for_delivery', storeOrderId: '' });
      onRefresh();
    } catch (err) {
      console.error(err);
      addToast({ type: 'error', message: 'Failed to mark as out for delivery' });
    } finally {
      setLoading(null);
    }
  };

  const handleConfirmCancelOrder = async () => {
    setLoading(confirmModal.storeOrderId);
    try {
      await cancelStoreOrder(confirmModal.storeOrderId, 'Cancelled by the mamagement');
      addToast({ type: 'success', message: 'Order cancelled successfully!' });
      setConfirmModal({ isOpen: false, type: 'cancel', storeOrderId: '' });
      onRefresh();
    } catch (err) {
      console.error(err);
      addToast({ type: 'error', message: 'Failed to cancel order' });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-none overflow-hidden mb-8 shadow-2xl transition-all">
      <div
        onClick={() => setExpanded((p) => !p)}
        className="flex flex-wrap items-center justify-between py-2 px-6 border-b border-white/5 bg-white/[0.02] gap-4 cursor-pointer hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-white font-bold text-sm">{order.id}</span>
          <span className="text-[#666] text-sm">•</span>
          <span className="text-[#888] text-sm flex items-center gap-2">
            <Package className="w-4 h-4" /> {order.placed}
          </span>

          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ml-2 ${statusColor}`}>
            {statusLabel}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-teal-950 text-white border-teal-500/20">
            Advanced Shipment
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-white font-bold">{order.payment.amountPaid}</span>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-[#888]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#888]" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/5">
          <div className="lg:col-span-4 flex flex-col divide-y divide-white/5">
            <div className="p-6">
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <User className="w-4 h-4 text-[#888]" /> Customer Details
              </h4>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-white font-medium text-base">{order.customer.name}</div>
                    <span className="bg-white/10 text-white text-xs px-2 py-0.5 rounded font-medium">
                      {order.customer.activeOrders} active orders
                    </span>
                  </div>
                  <div className="text-[#666] text-sm">
                    Ordered {order.placed}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 text-sm">
                  <div className="flex items-center gap-3 text-white">
                    <Phone className="w-4 h-4 text-[#666]" /> {order.customer.phone}
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <Mail className="w-4 h-4 text-[#666]" /> {order.customer.email}
                  </div>
                  <div className="flex items-start gap-3 text-white">
                    <MapPin className="w-4 h-4 text-[#666] mt-0.5 shrink-0" />
                    <span className="leading-relaxed text-[#aaa]">{order.customer.address}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 flex-1">
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#888]" /> Delivery Status
              </h4>

              <div className="space-y-5 text-sm">
                <div className="flex justify-between items-center bg-[#000] border border-white/5 p-4 rounded-xl">
                  <div>
                    <div className="text-[#888] text-xs mb-1">Status</div>
                    <div className="font-bold text-white">{statusLabel}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white/[0.01] flex flex-col divide-y divide-white/5 max-h-[800px] overflow-y-auto">
            {order.storeOrders.map((storeOrder) => (
              <div key={storeOrder.id} className="p-6 flex flex-col xl:flex-row gap-6">
                <div className="flex-1 min-w-0">
                  <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#888]" /> Store: {storeOrder.storeName}
                  </h4>
                  <div className="space-y-4">
                    {storeOrder.items.map((item, i) => (
                      <div key={i} className="bg-black border-[2px] border-white/5 rounded-xl p-4 flex gap-4 hover:border-white/10 transition-colors">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-[#111] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <div className="text-white font-medium text-base truncate pr-2">{item.name}</div>
                            <div className="text-white font-bold text-base whitespace-nowrap">{item.price}</div>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-[#666] mb-3">
                            <span>SKU: {item.sku}</span>
                            {item.variant && item.variant !== "-" && <span>Variant: {item.variant}</span>}
                            <span className="text-white font-medium">Qty: {item.qty}</span>
                            {item.options && Object.entries(item.options).map(([k, v]) => (
                              <span key={k}>{k}: <span className="text-[#ccc]">{v}</span></span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:w-[280px] shrink-0 space-y-4 text-sm mt-8 xl:mt-0">
                  <div className="bg-[#000] border border-white/5 p-4 rounded-xl">
                    <div className="text-[#888] text-xs mb-1">Admin Status</div>
                    <div className="text-white font-medium mb-3">{storeOrder.adminStatus}</div>

                    <div className="text-[#888] text-xs mb-1">Partner Status</div>
                    <div className="text-white font-medium">{storeOrder.partnerStatus}</div>
                  </div>

                  <div className="bg-[#000] border border-white/5 p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#888] text-xs">Subtotal</span>
                      <span className="text-white">₹{storeOrder.subtotal}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#888] text-xs">Shipping</span>
                      <span className="text-white">₹{storeOrder.shippingAmount}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-white/5">
                      <span className="text-[#888] text-xs font-semibold">Total</span>
                      <span className="text-white font-bold">₹{storeOrder.totalAmount}</span>
                    </div>
                  </div>

                  <div className="bg-teal-950 border border-teal-500/20 rounded-xl p-4 space-y-3">
                    <h5 className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                      <Truck className="w-4 h-4" /> Tracking Information
                    </h5>
                    {showEditTracking === storeOrder.id ? (
                      <div className="space-y-3">
                        <div>
                          <label className="text-teal-200 text-xs block mb-1">Courier Provider</label>
                          <input
                            type="text"
                            value={trackingFormData.courierProvider}
                            onChange={(e) => setTrackingFormData({ ...trackingFormData, courierProvider: e.target.value })}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-teal-400"
                          />
                        </div>
                        <div>
                          <label className="text-teal-200 text-xs block mb-1">Tracking Number</label>
                          <input
                            type="text"
                            value={trackingFormData.trackingNumber}
                            onChange={(e) => setTrackingFormData({ ...trackingFormData, trackingNumber: e.target.value })}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-teal-400"
                          />
                        </div>
                        <div>
                          <label className="text-teal-200 text-xs block mb-1">Tracking URL</label>
                          <input
                            type="url"
                            value={trackingFormData.trackingUrl}
                            onChange={(e) => setTrackingFormData({ ...trackingFormData, trackingUrl: e.target.value })}
                            className="w-full bg-[#111] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-teal-400"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveTrackingInfo(storeOrder.id)}
                            disabled={loading === storeOrder.id}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white text-black font-bold rounded-full text-sm hover:bg-[#e0e0e0] disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            {loading === storeOrder.id ? 'Saving...' : (
                              <>
                                <Save className="w-4 h-4" /> Save
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setShowEditTracking(null);
                              setTrackingFormData({ courierProvider: '', trackingNumber: '', trackingUrl: '' });
                            }}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-full text-sm transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-white text-sm">
                        {storeOrder.courierProvider && (
                          <div>
                            <span className="text-teal-200 text-xs font-semibold">Courier:</span> {storeOrder.courierProvider}
                          </div>
                        )}
                        {storeOrder.trackingNumber && (
                          <div>
                            <span className="text-teal-200 text-xs font-semibold">Tracking ID:</span> {storeOrder.trackingNumber}
                          </div>
                        )}
                        {storeOrder.trackingUrl && (
                          <a href={storeOrder.trackingUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-teal-200 hover:text-white transition-colors text-xs font-semibold">
                            <Truck className="w-3 h-3" /> Track Shipment
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    {statusKey !== 'DELIVERED' && statusKey !== 'CANCELLED' && (
                      <>
                        {!showEditTracking && (
                          <button
                            onClick={() => {
                              setShowEditTracking(storeOrder.id);
                              setTrackingFormData({
                                courierProvider: storeOrder.courierProvider || '',
                                trackingNumber: storeOrder.trackingNumber || '',
                                trackingUrl: storeOrder.trackingUrl || ''
                              });
                            }}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-teal-950 text-white font-bold rounded-full text-sm hover:bg-teal-900 transition-colors cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                            Adjust Tracking
                          </button>
                        )}
                        {['SHIPPED', 'IN_TRANSIT'].includes(statusKey) && (
                          <button
                            onClick={() => setConfirmModal({ isOpen: true, type: 'out_for_delivery', storeOrderId: storeOrder.id })}
                            disabled={loading === storeOrder.id}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-950 text-white font-bold rounded-full text-sm hover:bg-cyan-900 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <MapPin className="w-4 h-4" />
                            {loading === storeOrder.id ? 'Marking...' : 'Mark Out for Delivery'}
                          </button>
                        )}
                        <button
                          onClick={() => setConfirmModal({ isOpen: true, type: 'deliver', storeOrderId: storeOrder.id })}
                          disabled={loading === storeOrder.id}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-950 text-white font-bold rounded-full text-sm hover:bg-green-900 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          {loading === storeOrder.id ? 'Marking...' : 'Mark Delivered'}
                        </button>
                        <button
                          onClick={() => setConfirmModal({ isOpen: true, type: 'cancel', storeOrderId: storeOrder.id })}
                          disabled={loading === storeOrder.id}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-950 text-white font-bold rounded-full text-sm hover:bg-red-900 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                          {loading === storeOrder.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, type: 'cancel', storeOrderId: '' })}
        onConfirm={
          confirmModal.type === 'cancel'
            ? handleConfirmCancelOrder
            : confirmModal.type === 'out_for_delivery'
              ? handleConfirmMarkOutForDelivery
              : handleConfirmMarkAsDelivered
        }
        title={
          confirmModal.type === 'cancel'
            ? 'Cancel Order'
            : confirmModal.type === 'out_for_delivery'
              ? 'Mark as Out for Delivery'
              : 'Mark as Delivered'
        }
        message={
          confirmModal.type === 'cancel'
            ? 'Are you sure you want to cancel this shipment? This action cannot be undone.'
            : confirmModal.type === 'out_for_delivery'
              ? 'Confirm that this shipment is now out for delivery. The buyer timeline will update immediately.'
              : 'Are you sure you want to mark this order as delivered? This action cannot be undone.'
        }
        confirmText={
          confirmModal.type === 'cancel'
            ? 'Cancel Order'
            : confirmModal.type === 'out_for_delivery'
              ? 'Mark Out for Delivery'
              : 'Mark as Delivered'
        }
        cancelText="No, Go Back"
        isLoading={loading === confirmModal.storeOrderId}
        variant={confirmModal.type === 'cancel' ? 'danger' : 'success'}
      />
    </div>
  );
}

export default function AdvancedShipmentTab({ orders, onRefresh }: AdvancedShipmentTabProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
          <Truck className="w-7 h-7 text-[#444]" />
        </div>
        <div className="text-center">
          <div className="text-white font-semibold text-base">No advanced shipments</div>
          <div className="text-[#555] text-sm mt-1">
            Orders that have been shipped with tracking information will appear here.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-2">
        <Truck className="w-4 h-4 text-[#888]" />
        <span className="text-[#888] text-sm">
          <span className="font-bold text-white">{orders.length}</span> advanced shipment
          {orders.length !== 1 ? "s" : ""} in progress
        </span>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <AdvancedShipmentCard key={order.id} order={order} onRefresh={onRefresh} />
        ))}
      </div>
    </div>
  );
}
