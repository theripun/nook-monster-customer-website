"use client";

import { useState } from "react";
import {
  Search, Filter, List, Users, Calendar, MapPin,
  CreditCard, Package, Settings, ChevronDown, Building, Tag
} from "lucide-react";
import OrderCard, { OrderData } from "./components/OrderCard";
import CustomerGroupCard from "./components/CustomerGroupCard";
import ShipmentsTab from "./components/ShipmentsTab";
import AdvancedShipmentTab from "./components/AdvancedShipmentTab";
import { ToastProvider } from "./components/Toast";

const MOCK_ORDERS: OrderData[] = [];

import { useEffect } from "react";
import { getAdminOrders, getAdminSetting, updateAdminSetting, approveAdminOrder, rejectAdminOrder } from "@/lib/api/admin-api";

function getOrderTabStatus(order: any): OrderData['tabStatus'] {
  const storeGroups = order.storeGroups || [];

  if (storeGroups.some((sg: any) => sg.shipping_status === 'DELIVERED')) return 'completed';
  if (storeGroups.some((sg: any) => sg.shipping_status === 'CANCELLED')) return 'canceled';
  if (storeGroups.some((sg: any) => sg.admin_status === 'REJECTED' || sg.partner_status === 'REJECTED')) return 'rejected';
  if (storeGroups.some((sg: any) => sg.admin_status === 'PENDING_REVIEW' || sg.partner_status === 'PENDING_ACCEPTANCE')) return 'pending';
  if (storeGroups.length > 0 && storeGroups.every((sg: any) => sg.admin_status === 'APPROVED' && sg.partner_status === 'ACCEPTED')) return 'processed';
  return order.status === 'CANCELLED' ? 'canceled' : 'pending';
}

export default function OrdersPage() {
  const formatPrice = (price: any) => {
    if (!price && price !== 0) return "0";
    return new Intl.NumberFormat('en-IN').format(Number(price));
  };
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<'orders' | 'customers'>('orders');
  const [activeTab, setActiveTab] = useState<'pending' | 'processed' | 'completed' | 'canceled' | 'returned' | 'rejected' | 'shipments' | 'advanced-shipment'>('pending');
  const [isAutomation, setIsAutomation] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [settingRes, ordersRes] = await Promise.all([
        getAdminSetting('order_automation'),
        getAdminOrders()
      ]);

      setIsAutomation(settingRes.data?.value === 'true');

      const mappedOrders: OrderData[] = (ordersRes.data || []).map((o: any) => ({
        id: o.order_number,
        rawId: o.id,
        placed: new Date(o.created_at).toLocaleString(),
        priority: "Normal",
        paymentBadge: o.payment_status === 'SUCCESS' ? "Payment Verified" : (o.payment_status === 'PENDING' ? "Payment Pending" : o.payment_status),
        operationsStatus: o.status === 'ADMIN_REVIEW' ? 'Admin Review Required' : (o.status === 'PROCESSING' ? 'Processing' : o.status),
        storeOrders: (o.storeGroups || []).map((sg: any) => ({
          id: sg.id,
          storeOrderId: sg.store_order_number,
          storeName: sg.store_id.substring(0, 8),
          adminStatus: sg.admin_status,
          partnerStatus: sg.partner_status,
          shippingStatus: sg.shipping_status,
          shippingMode: sg.shipping_mode,
          subtotal: formatPrice(sg.subtotal_amount),
          shippingAmount: formatPrice(sg.shipping_amount),
          totalAmount: formatPrice(sg.total_amount),
          courierProvider: sg.courier_provider,
          trackingNumber: sg.tracking_number,
          trackingUrl: sg.tracking_url,
          items: (o.items || []).filter((i: any) => i.store_order_id === sg.id).map((item: any) => ({
            id: item.id,
            image: item.product_image_url || "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=200",
            name: item.product_title,
            sku: item.sku || "-",
            variant: item.variant_title || "-",
            qty: item.quantity,
            price: `₹${formatPrice(item.unit_price)}`,
            sellerName: sg.store_id.substring(0, 8),
            availability: "Unknown",
            fulfilment: "Partner",
            options: item.selected_options || {}
          }))
        })),
        customer: {
          name: o.deliveryAddress?.contact_name || o.buyer?.full_name || o.buyer?.phone_number || "Unknown",
          email: o.deliveryAddress?.email || o.buyer?.email || "No Email",
          phone: o.deliveryAddress?.contact_phone || o.buyer?.phone_number || "-",
          location: o.deliveryAddress?.city || "-",
          address: o.deliveryAddress
            ? `${o.deliveryAddress.address_line_1 || ''}${o.deliveryAddress.address_line_2 ? ', ' + o.deliveryAddress.address_line_2 : ''}, ${o.deliveryAddress.city || ''}, ${o.deliveryAddress.state || ''} - ${o.deliveryAddress.postal_code || ''}`
            : "-",
          type: (o.buyer?.activeOrders > 1) ? "Returning" : "New",
          activeOrders: o.buyer?.activeOrders || 0
        },
        payment: {
          method: "Card",
          status: o.payment_status,
          transactionId: "-",
          amountPaid: `₹${formatPrice(o.total_amount || o.grand_total_amount)}`,
          sellerPayable: `₹${formatPrice(o.subtotal_amount)}`,
          platformFee: `₹${formatPrice(o.tax_amount || 0)}`
        },
        isProcessed: o.status !== 'ADMIN_REVIEW',
        tabStatus: getOrderTabStatus(o),
        shippingMode: (o.storeGroups || [])[0]?.shipping_mode,
        shippingStatus: (o.storeGroups || [])[0]?.shipping_status,
        partnerInfo: {
          storeName: (o.storeGroups || [])[0]?.store_name,
          storeId: (o.storeGroups || [])[0]?.store_id,
          contactName: (o.storeGroups || [])[0]?.pickup_contact_name,
          contactPhone: (o.storeGroups || [])[0]?.pickup_contact_phone,
          pickupAddress: (o.storeGroups || [])[0]?.pickup_address,
          returnAddress: (o.storeGroups || [])[0]?.return_address,
        }
      }));
      setOrders(mappedOrders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutomation = async () => {
    const newValue = !isAutomation;
    setIsAutomation(newValue);
    try {
      await updateAdminSetting('order_automation', newValue ? 'true' : 'false');
    } catch (err) {
      console.error(err);
      setIsAutomation(!newValue); // revert on error
    }
  };

  const handleApproveStoreOrder = async (orderId: string, storeOrderId: string) => {
    try {
      await approveAdminOrder(storeOrderId);
      await fetchData(); // Refresh data to get new status
    } catch (err) {
      console.error(err);
      alert("Failed to approve store order");
    }
  };

  const handleRejectStoreOrder = async (orderId: string, storeOrderId: string) => {
    try {
      await rejectAdminOrder(storeOrderId);
      await fetchData(); // Refresh data
    } catch (err) {
      console.error(err);
      alert("Failed to reject store order");
    }
  };

  const filteredOrders = orders.filter(o => {
    if (activeTab === 'shipments') {
      return o.shippingMode === 'PLATFORM_PICKUP' && 
             !['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].includes(o.shippingStatus || '');
    }
    if (activeTab === 'advanced-shipment') {
      return ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.shippingStatus || '');
    }
    const currentTabStatus = o.tabStatus || (o.isProcessed ? 'processed' : 'pending');
    let matchTab = currentTabStatus === activeTab;

    return matchTab && (
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customer.phone.includes(searchTerm)
    );
  });

  // Group orders by customer for the 'customers' view
  const groupedByCustomer = filteredOrders.reduce((acc, order) => {
    const custId = order.customer.email;
    if (!acc[custId]) acc[custId] = [];
    acc[custId].push(order);
    return acc;
  }, {} as Record<string, OrderData[]>);

  const customerGroups = Object.values(groupedByCustomer);

  const tabCounts = {
    pending: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'pending').length,
    processed: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'processed').length,
    completed: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'completed').length,
    canceled: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'canceled').length,
    returned: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'returned').length,
    rejected: orders.filter(o => (o.tabStatus || (o.isProcessed ? 'processed' : 'pending')) === 'rejected').length,
    shipments: orders.filter(o => o.shippingMode === 'PLATFORM_PICKUP' && 
             !['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].includes(o.shippingStatus || '')).length,
    'advanced-shipment': orders.filter(o => ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.shippingStatus || '')).length,
  };

  return (
    <ToastProvider>
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 pb-12 mt-6">

      {/* Header */}
      <div className="px-8 mb-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h1 className="text-2xl font-semibold text-white">OrderOps</h1>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <span className="text-[#888] group-hover:text-white transition-colors text-sm font-semibold">Automation</span>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={isAutomation}
                  onChange={handleToggleAutomation}
                />
                <div className={`block w-11 h-6 rounded-full transition-colors border border-white/10 ${isAutomation ? 'bg-white' : 'bg-[#111]'}`}></div>
                <div className={`absolute left-1 top-1 w-4 h-4 rounded-full transition-transform shadow-sm ${isAutomation ? 'transform translate-x-5 bg-black' : 'bg-[#888]'}`}></div>
              </div>
            </label>
          </div>
        </div>

        <div className="flex bg-[#000] border-[3px] border-white/5 rounded-none p-1 w-full overflow-x-auto">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'pending' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Pending Actions
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'pending' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.pending}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('processed')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'processed' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Processed
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'processed' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.processed}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('shipments')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'shipments' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Shipments
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'shipments' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.shipments}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('advanced-shipment')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'advanced-shipment' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Fulfillment
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'advanced-shipment' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts['advanced-shipment']}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'completed' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Completed
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'completed' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.completed}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('canceled')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'canceled' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Canceled
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'canceled' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.canceled}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('returned')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'returned' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Returned
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'returned' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.returned}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'rejected' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
          >
            Rejected
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'rejected' ? 'bg-white text-black' : 'bg-white/10 text-[#888]'}`}>
              {tabCounts.rejected}
            </span>
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="px-8 mt-4">
        {activeTab === 'shipments' ? (
          <ShipmentsTab orders={filteredOrders} onRefresh={fetchData} />
        ) : activeTab === 'advanced-shipment' ? (
          <AdvancedShipmentTab orders={filteredOrders} onRefresh={fetchData} />
        ) : viewMode === 'orders' ? (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onApproveStoreOrder={(storeOrderId) => handleApproveStoreOrder(order.id, storeOrderId)}
                onRejectStoreOrder={(storeOrderId) => handleRejectStoreOrder(order.id, storeOrderId)}
              />
            ))}
            {filteredOrders.length === 0 && (
              <div className="text-center text-[#666] py-20">
                {activeTab === 'pending' ? 'You have no orders pending action.' :
                  activeTab === 'processed' ? 'You have no processed orders.' :
                    `You have no ${activeTab} orders.`}
              </div>
            )}
          </div>
        ) : (
          <div>
            {customerGroups.map((group, idx) => (
              <CustomerGroupCard key={idx} orders={group} />
            ))}
            {customerGroups.length === 0 && (
              <div className="text-center text-[#666] py-20">No customers found matching your search.</div>
            )}
          </div>
        )}
      </div>

      </div>
    </ToastProvider>
  );
}
