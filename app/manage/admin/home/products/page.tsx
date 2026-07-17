"use client";

import React, { useState, useEffect } from "react";
import { Package, Search, Plus, Filter, MoreVertical, CheckCircle, AlertCircle, Clock, ChevronDown, ChevronUp, Tag, Store, Truck, Globe, CreditCard, Box, MapPin, DollarSign, Image as ImageIcon, Layers, XCircle, Pause, Play, Archive } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { name: 'Jan', sales: 400, views: 2400 },
  { name: 'Feb', sales: 300, views: 1398 },
  { name: 'Mar', sales: 200, views: 9800 },
  { name: 'Apr', sales: 278, views: 3908 },
  { name: 'May', sales: 189, views: 4800 },
  { name: 'Jun', sales: 239, views: 3800 },
  { name: 'Jul', sales: 349, views: 4300 },
];

const STATS = [
  { label: "Total Products", value: "4,205", desc: "All products added to the platform.", icon: Package, color: "text-white", bg: "bg-[#111]" },
  { label: "Active Listings", value: "3,892", desc: "Products currently live and available for purchase.", icon: CheckCircle, color: "text-white", bg: "bg-[#111]" },
  { label: "Out of Stock", value: "145", desc: "Products unavailable due to low or empty inventory.", icon: AlertCircle, color: "text-white", bg: "bg-[#111]" },
  { label: "Pending Approval", value: "28", desc: "Products waiting for admin review before going live.", icon: Clock, color: "text-white", bg: "bg-[#111]" },
];

const MOCK_PRODUCTS = [
  { id: "PRD-1029", image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&q=80&w=200", name: "Premium Wireless Headphones", sku: "WH-100-BLK", category: "Electronics", seller: "Nook Official", region: "Global", stock: 124, price: "$299.00", cost: "$145.00", margin: "51%", status: "Active", orders: "1.2k", rating: "4.8", updated: "Oct 24, 2024" },
  { id: "PRD-1030", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=200", name: "Minimalist Desk Lamp", sku: "DL-200-WHT", category: "Home & Office", seller: "Lumina Labs", region: "US Only", stock: 0, price: "$89.00", cost: "$35.00", margin: "60%", status: "Out of Stock", orders: "450", rating: "4.5", updated: "Sep 15, 2024" },
  { id: "PRD-1031", image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&q=80&w=200", name: "Mechanical Keyboard", sku: "MK-500-RGB", category: "Electronics", seller: "TechGear", region: "Global", stock: 45, price: "$149.00", cost: "$70.00", margin: "53%", status: "Active", orders: "890", rating: "4.9", updated: "Oct 26, 2024" },
  { id: "PRD-1032", image: "https://images.unsplash.com/photo-1481833761820-0509d3217039?auto=format&fit=crop&q=80&w=200", name: "Ceramic Coffee Mug", sku: "CM-001-CRM", category: "Kitchen", seller: "Artisan Co.", region: "India, US", stock: 200, price: "$24.00", cost: "$8.00", margin: "66%", status: "Pending Approval", orders: "0", rating: "N/A", updated: "Oct 27, 2024" }
];

import {
  getAdminProductsOverviewStats, getAdminProductsOverviewList, getAdminProductRowDetails,
  approveProduct, rejectProduct, requestProductChanges, pauseProduct, resumeProduct, archiveProduct
} from "@/lib/api/admin-api";
import { Loader2 } from "lucide-react";

function SectionCard({ title, icon: Icon, children }: any) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
        <Icon className="w-4 h-4" /> {title}
      </h3>
      <div className={`bg-teal-950/50 p-6 relative transition-all duration-300 ${expanded ? 'h-auto' : 'h-[320px] overflow-hidden'}`}>
        <div className="space-y-6">
          {children}
        </div>
        {!expanded && (
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-teal-950/50 to-transparent flex items-end justify-center pb-4">
            <button
              onClick={() => setExpanded(true)}
              className="text-white text-sm font-bold underline cursor-pointer hover:text-[#fff]"
            >
              Show more...
            </button>
          </div>
        )}
        {expanded && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setExpanded(false)}
              className="text-white text-sm font-bold underline cursor-pointer hover:text-[#fff]"
            >
              Show less
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Row Expansion State
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [rowDetailsCache, setRowDetailsCache] = useState<Record<string, any>>({});
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  // Action States
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [changesMessage, setChangesMessage] = useState("");
  const [pauseReason, setPauseReason] = useState("");
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isChangesModalOpen, setIsChangesModalOpen] = useState(false);
  const [actionProductId, setActionProductId] = useState<string | null>(null);

  const handleAction = async (productId: string, actionFn: () => Promise<void>) => {
    setActionLoading(true);
    try {
      await actionFn();
      setIsRejectModalOpen(false);
      setIsChangesModalOpen(false);
      setRejectReason("");
      setChangesMessage("");
      setPauseReason("");
      // Refresh the row details and table data
      const res = await getAdminProductRowDetails(productId);
      setRowDetailsCache(prev => ({ ...prev, [productId]: res.data }));
      fetchStats();
      fetchProducts(currentPage);
    } catch (e) {
      console.error(e);
      alert("Action failed: " + (e as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRowClick = async (productId: string) => {
    if (expandedProductId === productId) {
      setExpandedProductId(null);
      return;
    }
    setExpandedProductId(productId);

    if (!rowDetailsCache[productId]) {
      setIsFetchingDetails(true);
      try {
        const res = await getAdminProductRowDetails(productId);
        setRowDetailsCache(prev => ({ ...prev, [productId]: res.data }));
      } catch (err) {
        console.error("Failed to fetch details", err);
      } finally {
        setIsFetchingDetails(false);
      }
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts(1);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  useEffect(() => {
    fetchProducts(currentPage);
  }, [currentPage]);

  const fetchStats = async () => {
    setIsLoadingStats(true);
    try {
      const res = await getAdminProductsOverviewStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const fetchProducts = async (page: number) => {
    setIsLoadingProducts(true);
    try {
      const res = await getAdminProductsOverviewList({ page, limit, search: searchTerm });
      setProducts(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const currentStats = stats ? [
    { label: "Total Products", value: stats.total_products?.toLocaleString() || "0", desc: "All products added to the platform.", icon: Package, color: "text-white", bg: "bg-[#111]" },
    { label: "Active Listings", value: stats.total_active_listings?.toLocaleString() || "0", desc: "Products currently live and available for purchase.", icon: CheckCircle, color: "text-white", bg: "bg-[#111]" },
    { label: "Out of Stock", value: stats.out_of_stock_products?.toLocaleString() || "0", desc: "Products unavailable due to low or empty inventory.", icon: AlertCircle, color: "text-white", bg: "bg-[#111]" },
    { label: "Pending Approval", value: stats.pending_approval_products?.toLocaleString() || "0", desc: "Products waiting for admin review before going live.", icon: Clock, color: "text-white", bg: "bg-[#111]" },
  ] : STATS;


  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 pb-12 mt-6">

      {/* Header */}
      <div className="px-8 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-semibold text-white mb-20">Products Overview</h1>
          {/* <p className="text-[#888] text-sm max-w-xl leading-relaxed">
            Manage product listings, inventory, pricing, availability, and product performance.
          </p> */}
        </div>
        {/* <button className="bg-white text-black px-5 py-2.5 rounded-full cursor-pointer text-sm font-semibold flex items-center gap-2 hover:bg-white/90 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.15)]">
          <Plus className="w-4 h-4" /> Add Product
        </button> */}
      </div>

      {/* Top Section: Stats & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-8 mb-8">

        {/* Left: Stats Grid */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {currentStats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-black border-[3px] border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-white/5 transition-colors flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <span className="text-xl font-bold text-white">{stat.value}</span>
                </div>
                <div>
                  <div className="text-[#fff] font-medium text-xs mb-1">{stat.label}</div>
                  <div className="text-[#666] text-[10px] leading-relaxed">{stat.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Chart */}
        <div className="lg:col-span-7 bg-black border-[3px] border-white/5 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-white text-base font-medium">Product Engagement</h2>
              <p className="text-[#666] text-xs mt-1">Monthly views vs sales</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                <span className="text-white">Views</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#333]"></div>
                <span className="text-[#888]">Sales</span>
              </div>
            </div>
          </div>
          <div className="flex-1 w-full h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ffc8ff" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#666666" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#555', fontSize: 10, fontWeight: 500 }} dy={10} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#555', fontSize: 10, fontWeight: 500 }} dx={-10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #222', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#fff', fontWeight: 600 }}
                  labelStyle={{ color: '#888', marginBottom: '4px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="views" stroke="#000000ff" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" activeDot={{ r: 6, fill: "#000000ff", stroke: "#000", strokeWidth: 3 }} />
                <Area type="monotone" dataKey="sales" stroke="#000000ff" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" activeDot={{ r: 6, fill: "#000000ff", stroke: "#000", strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Table Section */}
      <div className="px-8">
        <div className="bg-black border-[3px] border-white/5 rounded-2xl overflow-hidden">
          <div className="p-6 border-b-[3px] border-white/5 flex items-center justify-between">
            <h2 className="text-white text-base font-medium">All Products</h2>
            <div className="flex gap-4 items-center">
              <div className="relative">
                <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-[#000] border-3 border-white/5 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder:text-[#666] focus:outline-none focus:border-[#fff]/10 w-[240px]"
                />
              </div>
              <button className="text-xs font-semibold text-[#888] bg-[#111] border-3 border-white/5 px-4 py-2 rounded-lg hover:text-white transition-colors flex items-center gap-2">
                <Filter className="w-3 h-3" /> Filters
              </button>
              <button className="text-xs font-semibold text-[#fff] bg-[#000] border-3 border-[#fff]/5 px-4 py-2 rounded-lg hover:bg-[#111]/80 transition-colors shrink-0">
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto min-h-[500px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-[3px] border-white/5 bg-[#050505]">
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Product</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Category</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Seller / Source</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Region</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Stock</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Price</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Status</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Orders / Rating</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-[3px] divide-white/5">
                {isLoadingProducts ? (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-[#fff]">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-[#fff]">No products found.</td>
                  </tr>
                ) : products.map((product) => (
                  <React.Fragment key={product.product_id}>
                    <tr onClick={() => handleRowClick(product.product_id)} className={`hover:bg-[#111]/50 transition-colors group cursor-pointer ${expandedProductId === product.product_id ? 'bg-[#111]/50' : ''}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 p-1 h-10 rounded-lg bg-[#111] overflow-hidden shrink-0">
                            {product.product_image ? (
                              <img src={product.product_image} alt={product.product_title} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-[#444] m-auto mt-2.5" />
                            )}
                          </div>
                          <div>
                            <div className="text-white font-semibold text-sm group-hover:underline text-left truncate max-w-[200px]">
                              {product.product_title}
                            </div>
                            <div className="text-[#fff] text-[10px] font-medium mt-0.5">{product.product_handle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs font-medium text-[#fff]">{product.category}</td>
                      <td className="p-4 text-xs fomt-medium text-[#fff]">{product.seller?.store_name}</td>
                      <td className="p-4 text-xs text-white font-medium">{product.selling_region?.country || 'Global'}</td>
                      <td className="p-4">
                        <span className={`text-xs font-bold ${product.stock_quantity > 0 ? 'text-white' : 'text-red-500'}`}>{product.stock_quantity}</span>
                      </td>
                      <td className="p-4">
                        <div className="text-white font-bold text-sm">{product.currency} {product.price}</div>
                        {product.discount_percentage > 0 && <div className="text-[#fff] text-[10px] font-semibold mt-0.5">-{product.discount_percentage}% off</div>}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-[4px] text-[9px] font-bold tracking-widest uppercase
                          ${product.listing_status === 'active' && product.approval_status === 'approved' ? 'bg-[#fff]/10 text-[#fff]' :
                            product.listing_status === 'archived' ? 'bg-[#fff]/10 text-[#fff]' :
                              product.approval_status === 'submitted_for_review' ? 'bg-teal-950 text-[#fff]' :
                                'bg-[#f44336]/10 text-[#f44336]'}`}>
                          {product.approval_status === 'approved' ? product.listing_status : product.approval_status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-white font-medium text-sm">{product.total_orders} <span className="text-[#666] text-xs font-normal">orders</span></div>
                        <div className="text-[#fff] text-[11px] font-bold mt-0.5">★ {product.rating_average || '0.0'}</div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="text-[#888] p-2 rounded-lg group-hover:bg-[#222] transition-colors inline-block">
                          {expandedProductId === product.product_id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </td>
                    </tr>

                    {/* Collapsible Details Row */}
                    {expandedProductId === product.product_id && (
                      <tr>
                        <td colSpan={9} className="p-0 border-0 bg-black">
                          <div className="animate-in slide-in-from-top-1 fade-in duration-200 border-b-[3px] border-white/5 pb-8">
                            {isFetchingDetails && !rowDetailsCache[product.product_id] ? (
                              <div className="flex flex-col items-center justify-center py-16 text-[#888]">
                                <Loader2 className="w-6 h-6 animate-spin mb-3 text-white" />
                                <span className="text-xs font-medium tracking-wide uppercase">Loading Detailed Intel...</span>
                              </div>
                            ) : (
                              (() => {
                                const d = rowDetailsCache[product.product_id];
                                if (!d) return <div className="text-red-500 py-10 text-center font-medium">Failed to load details</div>;
                                return (
                                  <div className="p-8 space-y-10">

                                    {/* Status & Review Section */}
                                    <div className="p-5 bg-teal-950/50 flex flex-col gap-4">
                                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                          <div className="text-xs text-white font-bold uppercase tracking-wider mb-1">Current Status</div>
                                          <div className="text-lg font-bold text-[#fff] capitalize flex items-center gap-2">
                                            {d.review_status.approval_status.replace(/_/g, ' ')}
                                            <span className="text-xs px-2 py-1 bg-white/10 text-white rounded-full ml-2">
                                              Listing: {d.review_status.listing_status.replace(/_/g, ' ')}
                                            </span>
                                          </div>
                                          {d.review_status.rejection_reason && (
                                            <div className="text-sm mt-2 text-rose-500 font-bold">Rejection Reason: {d.review_status.rejection_reason}</div>
                                          )}
                                          {d.review_status.changes_request_message && (
                                            <div className="text-sm mt-2 text-yellow-500 font-bold">Changes Requested: {d.review_status.changes_request_message}</div>
                                          )}
                                        </div>
                                        <div className="flex flex-col md:flex-row items-center gap-3">
                                          {d.review_status.approval_status === 'submitted_for_review' && (
                                            <>
                                              <button
                                                onClick={() => handleAction(product.product_id, () => approveProduct(product.product_id, { make_active: true, review_note: 'Approved by Admin' }))}
                                                disabled={actionLoading}
                                                className="w-full md:w-auto text-xs px-6 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                                              >
                                                <CheckCircle className="w-4 h-4" /> Approve
                                              </button>
                                              <button
                                                onClick={() => { setActionProductId(product.product_id); setIsChangesModalOpen(true); }}
                                                disabled={actionLoading}
                                                className="w-full md:w-auto text-xs px-6 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                                              >
                                                <AlertCircle className="w-4 h-4" /> Request Changes
                                              </button>
                                              <button
                                                onClick={() => { setActionProductId(product.product_id); setIsRejectModalOpen(true); }}
                                                disabled={actionLoading}
                                                className="w-full md:w-auto text-xs px-6 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                                              >
                                                <XCircle className="w-4 h-4" /> Reject
                                              </button>
                                            </>
                                          )}
                                        </div>
                                      </div>

                                      {/* Management Actions */}
                                      {d.review_status.approval_status === 'approved' && (
                                        <div className="mt-4 p-5 bg-black border-2 border-white/5 flex flex-col gap-4">
                                          <div className="text-xs text-white font-bold uppercase tracking-wider">Product Management Actions</div>
                                          <div className="flex flex-wrap items-center gap-3">
                                            {d.review_status.listing_status === 'active' && (
                                              <div className="flex gap-2">
                                                <input
                                                  type="text"
                                                  placeholder="Reason for pausing..."
                                                  className="w-64 bg-black border-3 border-white/5 p-2 rounded-none text-white focus:outline-none text-sm"
                                                  value={pauseReason}
                                                  onChange={(e) => setPauseReason(e.target.value)}
                                                />
                                                <button
                                                  onClick={() => handleAction(product.product_id, () => pauseProduct(product.product_id, { reason: pauseReason }))}
                                                  disabled={actionLoading || !pauseReason}
                                                  className="px-6 py-1 bg-white hover:bg-white/80 text-xs text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2"
                                                >
                                                  <Pause className="w-4 h-4" /> Pause
                                                </button>
                                              </div>
                                            )}
                                            {d.review_status.listing_status === 'paused_by_admin' && (
                                              <button
                                                onClick={() => handleAction(product.product_id, () => resumeProduct(product.product_id, { review_note: 'Resumed by Admin' }))}
                                                disabled={actionLoading}
                                                className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2"
                                              >
                                                <Play className="w-4 h-4" /> Resume
                                              </button>
                                            )}
                                            {d.review_status.listing_status === 'archived' ? (
                                              <button
                                                onClick={() => handleAction(product.product_id, () => resumeProduct(product.product_id, { review_note: 'Unarchived by Admin' }))}
                                                disabled={actionLoading}
                                                className="px-6 py-2 bg-indigo-800 hover:bg-indigo-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2 ml-auto"
                                              >
                                                <Archive className="w-4 h-4" /> Unarchive
                                              </button>
                                            ) : (
                                              <button
                                                onClick={() => handleAction(product.product_id, () => archiveProduct(product.product_id, { reason: 'Archived by Admin' }))}
                                                disabled={actionLoading}
                                                className="px-6 py-3 bg-white hover:bg-white/80 text-black text-xs font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2 ml-auto"
                                              >
                                                <Archive className="w-4 h-4" /> Archive
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                      {/* Basic Details */}
                                      <SectionCard title="Product Basics" icon={Box}>
                                        <div className="flex flex-col gap-4">
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Title</div>
                                            <div className="font-bold text-lg">{d.product.title}</div>
                                            <div className="font-bold text-[#fff]">Handle: {d.product.handle}</div>
                                          </div>
                                          {d.product.subtitle && (
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Subtitle</div>
                                              <div className="text-sm font-bold">{d.product.subtitle}</div>
                                            </div>
                                          )}
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Short Description</div>
                                            <div className="text-sm font-bold">{d.product.short_description || "N/A"}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Full Description (HTML)</div>
                                            <div className="text-sm bg-black p-4 border border-white/5 rounded-lg max-h-40 overflow-y-auto font-bold text-white/90 custom-scrollbar" dangerouslySetInnerHTML={{ __html: d.product.description || "N/A" }} />
                                          </div>
                                          <div className="grid grid-cols-2 gap-4 mt-2">
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Category</div>
                                              <div className="text-sm font-bold capitalize">{d.product.category} {d.product.subcategory && `> ${d.product.subcategory}`}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Brand</div>
                                              <div className="text-sm font-bold">{d.product.brand_name || "N/A"}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Product Type</div>
                                              <div className="text-sm font-bold">{d.product.product_type || "N/A"}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Condition</div>
                                              <div className="text-sm font-bold">{d.product.condition || "N/A"}</div>
                                            </div>
                                          </div>
                                        </div>
                                      </SectionCard>

                                      {/* Pricing & Inventory */}
                                      <SectionCard title="Pricing & Inventory" icon={DollarSign}>
                                        <div className="grid grid-cols-2 gap-6">
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Selling Price</div>
                                            <div className="text-2xl font-bold text-[#fff]">{d.pricing.currency} {d.pricing.price}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Compare at Price</div>
                                            <div className="text-lg font-bold line-through">{d.pricing.compare_at_price ? `${d.pricing.currency} ${d.pricing.compare_at_price}` : "N/A"}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Discount</div>
                                            <div className="text-sm font-bold text-[#fff]">{d.pricing.discount_percentage ? `${d.pricing.discount_percentage}% OFF` : "N/A"}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Tax Rate / HSN</div>
                                            <div className="text-sm font-bold">{d.product.tax_rate || 0}% / {d.product.hsn_or_tax_code || "N/A"}</div>
                                          </div>
                                        </div>

                                        <hr className="border-white/10 my-4" />

                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">SKU</div>
                                            <div className="text-sm font-bold">{d.inventory.sku || 'N/A'}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Barcode</div>
                                            <div className="text-sm font-bold">{d.inventory.barcode || "N/A"}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Stock Quantity</div>
                                            <div className="text-sm font-bold text-[#fff]">{d.inventory.stock_quantity}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Available / Reserved</div>
                                            <div className="text-sm font-bold">{d.inventory.available_quantity} / {d.inventory.reserved_quantity}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Min/Max Order</div>
                                            <div className="text-sm font-bold">{d.inventory.minimum_order_quantity} - {d.inventory.maximum_order_quantity || 'unlimited'}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Low Stock Alert</div>
                                            <div className="text-sm font-bold">{d.inventory.low_stock_threshold}</div>
                                          </div>
                                        </div>
                                      </SectionCard>

                                      {/* Media Files */}
                                      <div className="lg:col-span-2">
                                        <SectionCard title="Media Files" icon={ImageIcon}>
                                          {d.media?.length > 0 ? (
                                            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                                              {d.media.sort((a: any, b: any) => a.sort_order - b.sort_order).map((m: any) => (
                                                <div key={m.id} className="relative group shrink-0">
                                                  {m.media_type === 'image' ? (
                                                    <img src={m.url} alt={m.alt_text || "Product Image"} className="w-48 h-48 object-cover rounded-lg bg-transparent" />
                                                  ) : (
                                                    <video src={m.url} className="w-48 h-48 object-cover rounded-lg bg-black" controls />
                                                  )}
                                                  {m.is_primary && (
                                                    <div className="absolute top-2 left-2 bg-white text-black text-xs font-bold px-2 py-1 rounded-full shadow-lg">Primary</div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          ) : (
                                            <div className="text-sm font-bold text-white/50">No media uploaded</div>
                                          )}
                                        </SectionCard>
                                      </div>

                                      {/* Variants & Options */}
                                      <div className="lg:col-span-2">
                                        <SectionCard title="Variants & Options" icon={Layers}>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-2 uppercase">Variants List ({d.variants?.length || 0})</div>
                                            {d.variants?.length > 0 ? (
                                              <div className="overflow-x-auto rounded-xl border border-white/10 bg-transparent custom-scrollbar">
                                                <table className="w-full text-left text-sm border-collapse">
                                                  <thead className="bg-white/5 text-xs uppercase tracking-wider text-white">
                                                    <tr>
                                                      <th className="px-5 py-4 font-bold border-b border-white/10">Variant</th>
                                                      <th className="px-5 py-4 font-bold border-b border-white/10">SKU</th>
                                                      <th className="px-5 py-4 font-bold border-b border-white/10">Price</th>
                                                      <th className="px-5 py-4 font-bold border-b border-white/10">Stock</th>
                                                    </tr>
                                                  </thead>
                                                  <tbody className="divide-y divide-white/5 font-medium text-white/90">
                                                    {d.variants.map((v: any) => (
                                                      <tr key={v.variant_id} className="hover:bg-white/5 transition-colors">
                                                        <td className="px-5 py-4">
                                                          <div className="font-bold text-white">{v.title}</div>
                                                          <div className="text-xs text-white/60 mt-1">
                                                            {Object.entries(v.option_values || {}).map(([k, val]) => `${k}: ${val}`).join(' | ')}
                                                          </div>
                                                        </td>
                                                        <td className="px-5 py-4">{v.sku}</td>
                                                        <td className="px-5 py-4 text-[#fff] font-semibold">{d.pricing.currency} {v.price}</td>
                                                        <td className="px-5 py-4 text-white font-semibold">{v.stock_quantity}</td>
                                                      </tr>
                                                    ))}
                                                  </tbody>
                                                </table>
                                              </div>
                                            ) : (
                                              <div className="text-sm font-bold text-white/50">No variants available</div>
                                            )}
                                          </div>
                                        </SectionCard>
                                      </div>

                                      {/* Seller & Region */}
                                      <SectionCard title="Seller & Region" icon={Store}>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Store Name</div>
                                            <a href={d.seller.seller_profile_url} target="_blank" rel="noreferrer" className="text-[#fff] hover:underline text-sm font-bold">
                                              {d.seller.store_name}
                                            </a>
                                            <div className="text-xs text-[#888] font-bold mt-1">@{d.seller.store_handle}</div>
                                          </div>
                                          <div>
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Store Status</div>
                                            <div className="text-sm font-bold capitalize">{d.seller.store_status}</div>
                                          </div>
                                          <div className="col-span-2">
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Contact Details</div>
                                            <div className="text-sm font-bold">{d.seller.seller_phone} • {d.seller.seller_email}</div>
                                          </div>
                                          <div className="col-span-2 mt-2">
                                            <div className="text-xs text-white font-bold mb-1 uppercase">Selling Region</div>
                                            <div className="text-sm font-bold flex items-center gap-2">
                                              <MapPin className="w-4 h-4 text-white/50" />
                                              {d.region.city}, {d.region.state}, {d.region.country} ({d.region.pincode})
                                            </div>
                                          </div>
                                        </div>
                                      </SectionCard>

                                      {/* Shipping & Delivery */}
                                      <SectionCard title="Shipping & Delivery" icon={Truck}>
                                        {d.shipping ? (
                                          <div className="grid grid-cols-2 gap-4">
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Weight</div>
                                              <div className="text-sm font-bold">{d.shipping.weight_value} {d.shipping.weight_unit}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Dimensions</div>
                                              <div className="text-sm font-bold">{d.shipping.length}x{d.shipping.width}x{d.shipping.height} {d.shipping.dimension_unit}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Dispatch Time</div>
                                              <div className="text-sm font-bold">{d.shipping.dispatch_time || "N/A"}</div>
                                            </div>
                                            <div>
                                              <div className="text-xs text-white font-bold mb-1 uppercase">Shipping Mode</div>
                                              <div className="text-sm font-bold capitalize">{d.shipping.shipping_mode || "N/A"}</div>
                                            </div>
                                            <div className="col-span-2 mt-2">
                                              <div className="text-xs text-white font-bold mb-2 uppercase">Policies & Care</div>
                                              <div className="flex flex-wrap gap-2 text-xs font-bold">
                                                {d.shipping.cod_allowed && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">COD Allowed</span>}
                                                {d.shipping.fragile && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Fragile</span>}
                                                {d.shipping.return_allowed ? <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Returnable ({d.shipping.return_window_days} days)</span> : <span className="bg-white/5 border border-white/10 text-white/70 px-3 py-1.5 rounded-full">No Returns</span>}
                                                {d.shipping.exchange_allowed && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Exchange Allowed</span>}
                                                {d.shipping.warranty_available && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Warranty Available</span>}
                                              </div>
                                            </div>
                                            {d.shipping.care_instructions && (
                                              <div className="col-span-2 mt-2">
                                                <div className="text-xs text-white font-bold mb-1 uppercase">Care Instructions</div>
                                                <div className="text-sm font-bold">{d.shipping.care_instructions}</div>
                                              </div>
                                            )}
                                          </div>
                                        ) : (
                                          <div className="text-sm font-bold text-white/50">No shipping information</div>
                                        )}
                                      </SectionCard>

                                    </div>
                                  </div>
                                );
                              })()
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t-[3px] border-white/5 flex items-center justify-between bg-[#0a0a0a]">
            <div className="text-[#888] text-xs">
              Showing <span className="text-white font-medium">{pagination ? ((pagination.page - 1) * pagination.limit) + 1 : 1}</span> to <span className="text-white font-medium">{pagination ? Math.min(pagination.page * pagination.limit, pagination.total_items) : 100}</span> of <span className="text-white font-medium">{pagination ? pagination.total_items : '...'}</span> products
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={!pagination?.has_previous_page}
                className="px-3 py-1.5 rounded-lg bg-[#111] border border-white/5 text-[#888] text-xs font-medium hover:text-white hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Previous
              </button>
              <div className="flex items-center gap-1 px-2">
                <button className="w-7 h-7 rounded-lg bg-white/10 text-white text-xs font-bold flex items-center justify-center border border-white/10">{pagination?.page || 1}</button>
              </div>
              <button
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={!pagination?.has_next_page}
                className="px-3 py-1.5 rounded-lg bg-[#111] border border-white/5 text-[#888] text-xs font-medium hover:text-white hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Dialog open={isRejectModalOpen} onOpenChange={setIsRejectModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-black text-white p-8 rounded-none border-none border border-white/10 shadow-2xl backdrop-blur-xl z-[100]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Reject Product</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Please provide a reason for rejecting this product.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <textarea
              placeholder="Enter rejection reason..."
              className="w-full bg-black border-3 border-white/5 rounded-none p-4 text-white focus:outline-none focus:ring-2 focus:ring-white/20 min-h-[120px] font-bold"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-4">
              <button onClick={() => setIsRejectModalOpen(false)} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none">
                Cancel
              </button>
              <button onClick={() => actionProductId && handleAction(actionProductId, () => rejectProduct(actionProductId, { rejection_reason: rejectReason, rejection_code: 'violation' }))} disabled={actionLoading || !rejectReason} className="flex-1 py-3 bg-teal-950 hover:bg-teal-950/50 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none">
                Confirm Reject
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Changes Modal */}
      <Dialog open={isChangesModalOpen} onOpenChange={setIsChangesModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-black text-white p-8 rounded-none border-none border border-yellow-500/10 shadow-2xl backdrop-blur-xl z-[100]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Request Changes</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Explain what the partner needs to fix before this product can be approved.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <textarea
              placeholder="Enter details..."
              className="w-full bg-black border-3 border-white/5 rounded-none p-4 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500/20 min-h-[120px] font-bold"
              value={changesMessage}
              onChange={(e) => setChangesMessage(e.target.value)}
            />
            <div className="flex gap-4">
              <button onClick={() => setIsChangesModalOpen(false)} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none">
                Cancel
              </button>
              <button onClick={() => actionProductId && handleAction(actionProductId, () => requestProductChanges(actionProductId, { message: changesMessage }))} disabled={actionLoading || !changesMessage} className="flex-1 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none">
                Send Request
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
