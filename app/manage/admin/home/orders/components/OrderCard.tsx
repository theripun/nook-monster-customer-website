"use client";
import React, { useState } from 'react';
import {
  User, CreditCard, ShoppingBag, Building, CheckCircle,
  MapPin, Phone, Mail, Hash, Calendar, Tag, AlertCircle, Clock, ChevronDown, ChevronUp
} from 'lucide-react';

export type OrderItem = {
  id: string;
  image: string;
  name: string;
  sku: string;
  variant: string;
  qty: number;
  price: string;
  sellerName: string;
  fulfilment: string;
  availability: string;
  options?: Record<string, string>;
};

export type StoreOrderData = {
  id: string;
  storeOrderId: string;
  storeName: string;
  adminStatus: string;
  partnerStatus: string;
  shippingStatus?: string;
  shippingMode?: string;
  subtotal: string;
  shippingAmount: string;
  totalAmount: string;
  items: OrderItem[];
  courierProvider?: string;
  trackingNumber?: string;
  trackingUrl?: string;
};

export type OrderData = {
  id: string;
  rawId?: string;
  placed: string;
  priority: string;
  paymentBadge: string;
  operationsStatus: string;
  storeOrders: StoreOrderData[];

  customer: {
    name: string;
    phone: string;
    email: string;
    location: string;
    address: string;
    activeOrders: number;
    type: string;
  };

  payment: {
    status: string;
    method: string;
    transactionId: string;
    amountPaid: string;
    sellerPayable: string;
    platformFee: string;
    refundStatus?: string;
  };

  isProcessed?: boolean;
  tabStatus?: 'pending' | 'processed' | 'completed' | 'canceled' | 'returned' | 'rejected';
  shippingMode?: string;
  shippingStatus?: string;
  partnerInfo?: {
    storeName?: string;
    storeId?: string;
    pickupAddress?: string;
    returnAddress?: string;
    contactName?: string;
    contactPhone?: string;
  };
};

interface OrderCardProps {
  order: OrderData;
  onApproveStoreOrder?: (storeOrderId: string) => Promise<void> | void;
  onRejectStoreOrder?: (storeOrderId: string) => void;
}

export default function OrderCard({ order, onApproveStoreOrder, onRejectStoreOrder }: OrderCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-none overflow-hidden mb-8 shadow-2xl transition-all">

      {/* 1. Card Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex flex-wrap items-center justify-between py-2 px-6 border-b border-white/5 bg-white/[0.02] gap-4 cursor-pointer hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-white font-bold text-sm">{order.id}</span>
          <span className="text-[#666] text-sm">•</span>
          <span className="text-[#888] text-sm flex items-center gap-2"><Calendar className="w-4 h-4" /> {order.placed}</span>

          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ml-2
            ${order.priority === 'Urgent' ? 'bg-red-500/10 text-red-500' :
              order.priority === 'Scheduled' ? 'bg-blue-500/10 text-blue-500' :
                'bg-white/5 text-white'}`}>
            {order.priority}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold 
            ${order.paymentBadge === 'Payment Verified' ? 'bg-[#fff] text-[#000]' :
              order.paymentBadge === 'Payment Failed' ? 'bg-[#f00] text-[#fff]' :
                'bg-rose-900 text-[#fff]'}`}>
            {order.paymentBadge}
          </span>
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#000] text-white border border-white/10 shadow-sm">
            {order.operationsStatus}
          </span>
          {isExpanded ? <ChevronUp className="w-5 h-5 text-[#888]" /> : <ChevronDown className="w-5 h-5 text-[#888]" />}
        </div>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/5">

          {/* Left Column (Customer & Payment) - 4 cols */}
          <div className="lg:col-span-4 flex flex-col divide-y divide-white/5">

            {/* 2. Customer Section */}
            <div className="p-6">
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <User className="w-4 h-4 text-[#888]" /> Customer Details
              </h4>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-white font-medium text-base">{order.customer.name}</div>
                    <span className="bg-white/10 text-white text-xs px-2 py-0.5 rounded font-medium">{order.customer.type}</span>
                  </div>
                  <div className="text-[#888] text-sm">{order.customer.activeOrders} active orders</div>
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

            {/* 3. Payment Section */}
            <div className="p-6 flex-1">
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#888]" /> Payment Details
              </h4>

              <div className="space-y-5 text-sm">
                <div className="flex justify-between items-center bg-[#000] border border-white/5 p-4 rounded-xl">
                  <div>
                    <div className="text-[#888] text-xs mb-1">Status</div>
                    <div className={`font-bold ${order.payment.status === 'Paid' ? 'text-[#fff]' : 'text-[#fff]'}`}>
                      {order.payment.status}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#888] text-xs mb-1">Method</div>
                    <div className="text-white font-medium">{order.payment.method}</div>
                  </div>
                </div>

                <div className="space-y-3 px-1">
                  <div className="flex justify-between items-center text-[#888]">
                    <span>Transaction ID</span>
                    <span className="font-semibold text-white">{order.payment.transactionId}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-white/5">
                    <span className="text-[#888]">Amount Paid</span>
                    <span className="text-white font-bold text-base">{order.payment.amountPaid}</span>
                  </div>
                  {order.payment.refundStatus && (
                    <div className="flex justify-between items-center pt-3 border-t border-white/5">
                      <span className="text-white font-semibold">Refund Status</span>
                      <span className="text-ehite font-bold">{order.payment.refundStatus}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Right Area (Store Orders) - 8 cols */}
          <div className="lg:col-span-8 bg-white/[0.01] flex flex-col divide-y divide-white/5 max-h-[800px] overflow-y-auto">
            {order.storeOrders?.map((storeOrder) => (
              <div key={storeOrder.id} className="p-6 flex flex-col xl:flex-row gap-6">

                {/* Store Items */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#888]" /> Store: {storeOrder.storeName}
                  </h4>
                  <div className="space-y-4">
                    {storeOrder.items.map(item => (
                      <div key={item.id} className="bg-black border-[2px] border-white/5 rounded-xl p-4 flex gap-4 hover:border-white/10 transition-colors">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-[#111] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <div className="text-white font-medium text-base truncate pr-2">{item.name}</div>
                            <div className="text-white font-bold text-base whitespace-nowrap">{item.price}</div>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-[#888] mb-3">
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

                {/* Actions & Status */}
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

                  {/* First check for cancelled/rejected statuses */}
                  {storeOrder.shippingStatus === 'CANCELLED' || storeOrder.partnerStatus === 'REJECTED' ? (
                    <div className="bg-red-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-red-500/20">
                      {storeOrder.shippingStatus === 'CANCELLED' ? 'Cancelled' : 'Rejected by Partner'}
                    </div>
                  ) : storeOrder.adminStatus === 'PENDING_REVIEW' ? (
            <div className="flex flex-col gap-2 pt-2">
              <button
                disabled={isSubmitting}
                onClick={async () => {
                  setIsSubmitting(true);
                  try {
                    await onApproveStoreOrder?.(storeOrder.id);
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="w-full bg-[#fff] hover:bg-[#eee]/80 disabled:bg-[#ccc] disabled:cursor-not-allowed text-black border-3 border-transparent cursor-pointer py-2.5 rounded-full text-sm font-bold transition-colors flex items-center justify-center gap-2">
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                ) : null}
                Approve Store Order
              </button>
              <button
                disabled={isSubmitting}
                onClick={() => onRejectStoreOrder?.(storeOrder.id)}
                className="w-full bg-rose-950 hover:bg-rose-800/20 disabled:opacity-50 text-white border-3 border-transparent cursor-pointer py-2.5 rounded-full text-sm font-bold transition-colors">
                Reject Store Order
              </button>
            </div>
          ) : storeOrder.adminStatus === 'REJECTED' ? (
                    <div className="bg-red-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-red-500/20">
                      Rejected by Admin
                    </div>
                  ) : (
                    // Check shipping status next
                    storeOrder.shippingStatus === 'DELIVERED' ? (
                      <div className="bg-green-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-green-500/20">
                        Delivered
                      </div>
                    ) : storeOrder.shippingStatus === 'OUT_FOR_DELIVERY' ? (
                      <div className="bg-blue-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-blue-500/20">
                        Out for Delivery
                      </div>
                    ) : storeOrder.shippingStatus === 'IN_TRANSIT' ? (
                      <div className="bg-purple-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-purple-500/20">
                        In Transit
                      </div>
                    ) : storeOrder.shippingStatus === 'SHIPPED' ? (
                      <div className="bg-teal-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-teal-500/20">
                        Shipped
                      </div>
                    ) : storeOrder.shippingStatus === 'PACKED' ? (
                      <div className="bg-yellow-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-yellow-500/20">
                        Packed
                      </div>
                    ) : storeOrder.shippingStatus === 'PACKING' ? (
                      <div className="bg-orange-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-orange-500/20">
                        Packing
                      </div>
                    ) : storeOrder.shippingStatus === 'PICKUP_EMERGENCY' ? (
                      <div className="bg-orange-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-orange-500/20">
                        Awaiting Platform Pickup
                      </div>
                    ) : storeOrder.partnerStatus === 'ACCEPTED' ? (
                      <div className="bg-blue-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-blue-500/20">
                        Processing by Partner
                      </div>
                    ) : storeOrder.partnerStatus !== 'REJECTED' ? (
                      <div className="bg-green-950 text-white p-3 rounded-lg font-medium text-center text-xs border border-green-500/20">
                        Approved (Awaiting Partner)
                      </div>
                    ) : null
                  )}
                </div>

              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}
