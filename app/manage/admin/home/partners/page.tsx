"use client";

import { useState } from "react";
import { Search, Building, Star, Package, TrendingUp, CheckCircle, XCircle, AlertCircle, MapPin, FileText, ShieldCheck, Activity, PhoneCall, DollarSign, Wallet, X, ArrowLeft, ArrowRight, MoreVertical, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

import { useEffect } from "react";
import { ApplicationDetailsModal } from "./ApplicationDetailsModal";
import { ProductDetailsModal } from "./ProductDetailsModal";
import { UpdateDetailsModal } from "./UpdateDetailsModal";
import {
  getPartnerApplications, approvePartnerApplication, rejectPartnerApplication, updateStoreStatus, deleteStore, deletePartnerApplication,
  getAdminProducts, approveProduct, rejectProduct, requestProductChanges, pauseProduct, resumeProduct, archiveProduct,
  getAdminProductUpdates, approveAdminProductUpdate, rejectAdminProductUpdate, getPartnerOperationsStats
} from "@/lib/api/admin-api";

export default function PartnersPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<'total' | 'new' | 'rejected' | 'queries' | 'banned' | 'inventory' | 'updates'>('total');
  const [stats, setStats] = useState({ total: 0, new: 0, queries: 0, rejected: 0, banned: 0, inventory: 0, updates: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<any | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [selectedUpdateId, setSelectedUpdateId] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [activeTab]);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const statsRes = await getPartnerOperationsStats();
      if (statsRes.success) setStats(statsRes.data);

      if (activeTab === 'inventory') {
        const [productsRes, appsRes] = await Promise.all([
          getAdminProducts(),
          getPartnerApplications('approved')
        ]);
        setProducts(productsRes.data || []);
        setApplications(appsRes.applications || []);
        setSelectedStoreId(null); // Reset selection on fetch
      } else if (activeTab === 'updates') {
        const updatesRes = await getAdminProductUpdates();
        setUpdates(updatesRes.data?.items || []);
      } else {
        let statusParam = '';
        if (activeTab === 'new') statusParam = 'new_application';
        else if (activeTab === 'rejected') statusParam = 'rejected';
        else if (activeTab === 'banned') statusParam = 'banned';
        else if (activeTab === 'queries') statusParam = 'changes_requested';

        const data = await getPartnerApplications(statusParam);
        setApplications(data.applications || []);
      }
    } catch (e) {
      console.error("Failed to fetch data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = products.filter(prod => {
    return prod.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.sku?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const filteredApplications = applications.filter(app => {
    const businessName = app.business_profile?.business_name || "";
    const storeName = app.store_basics?.store_name || "";
    return businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      storeName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleApprove = async (id: string, payload: any) => {
    await approvePartnerApplication(id, payload);
    fetchApplications();
  };

  const handleReject = async (id: string, payload: any) => {
    await rejectPartnerApplication(id, payload);
    fetchApplications();
  };

  const handleUpdateStoreStatus = async (storeId: string, status: string, reason?: string) => {
    await updateStoreStatus(storeId, status, reason);
    fetchApplications();
  };

  const handleDeleteStore = async (storeId: string) => {
    await deleteStore(storeId);
    fetchApplications();
  };

  const handleDeleteApplication = async (applicationId: string) => {
    await deletePartnerApplication(applicationId);
    fetchApplications();
    setSelectedApplication(null);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] w-full overflow-hidden bg-black">

      {/* Header & Tabs */}
      <div className="px-8 py-6 border-b-[3px] border-white/5 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h1 className="text-2xl font-semibold text-white">P-Operations</h1>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex bg-[#000] border-[3px] border-white/5 rounded-none p-1 w-full md:w-auto shrink-0 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            <button
              onClick={() => { setActiveTab('total'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'total' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Total Partners <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.total}</span>
            </button>
            <button
              onClick={() => { setActiveTab('new'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'new' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              New Applications <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.new}</span>
            </button>
            <button
              onClick={() => { setActiveTab('queries'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'queries' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Queries <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.queries}</span>
            </button>
            <button
              onClick={() => { setActiveTab('rejected'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'rejected' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Rejected <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.rejected}</span>
            </button>
            <button
              onClick={() => { setActiveTab('banned'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'banned' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Banned <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.banned}</span>
            </button>
            <button
              onClick={() => { setActiveTab('inventory'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'inventory' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Inventory <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.inventory}</span>
            </button>
            <button
              onClick={() => { setActiveTab('updates'); setSelectedApplication(null); }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-none text-sm font-bold transition-all whitespace-nowrap
              ${activeTab === 'updates' ? 'bg-[#fff]/5 text-white shadow-sm' : 'text-[#666] hover:text-[#aaa]'}`}
            >
              Updates <span className="bg-white/10 text-white/90 text-[10px] px-2 py-0.5 rounded-full">{stats.updates}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="flex-1 overflow-y-auto p-8 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          </div>
        ) : activeTab === 'updates' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {updates.map(update => (
              <div key={update.id} onClick={() => setSelectedUpdateId(update.id)} className="group bg-black rounded-3xl border-[2px] border-white/5 p-6 hover:border-white/20 hover:bg-white/[0.02] transition-all duration-300 flex flex-col cursor-pointer relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-5 h-5 text-white/30" />
                </div>
                <div className="flex justify-between items-start mb-6">
                  <div className="pr-8">
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="w-4 h-4 text-white/50" />
                      <h3 className="text-white font-bold text-lg truncate">ID: {update.product_id?.substring(0, 8)}...</h3>
                    </div>
                    <div className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{new Date(update.submitted_at).toLocaleString()}</div>
                  </div>
                </div>

                {update.seller_note && (
                  <div className="mb-4 text-sm text-white/50 italic line-clamp-2">
                    "{update.seller_note}"
                  </div>
                )}

                <div className="mt-auto pt-4 border-t-[2px] border-white/5">
                  <div className="text-white/30 text-[10px] mb-3 font-bold uppercase tracking-widest flex justify-between items-center">
                    <span>Changed Fields</span>
                    <span className="bg-white/10 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Review
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {update.changed_fields?.slice(0, 3).map((f: string) => (
                      <span key={f} className="text-xs font-medium bg-white/5 text-white/80 px-2.5 py-1 rounded-md border border-white/5">{f.split('.').pop()}</span>
                    ))}
                    {update.changed_fields?.length > 3 && <span className="text-xs font-bold bg-white/10 text-white px-2.5 py-1 rounded-md">+{update.changed_fields.length - 3}</span>}
                  </div>
                </div>
              </div>
            ))}
            {updates.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-32 border-2 border-dashed border-white/5 rounded-3xl bg-black">
                <CheckCircle className="w-16 h-16 text-white/10 mb-6" />
                <h3 className="text-white font-bold text-2xl mb-2">All caught up!</h3>
                <p className="text-white/40 font-medium">No pending product updates to review.</p>
              </div>
            )}
          </div>
        ) : activeTab === 'inventory' ? (
          <div className="flex flex-col md:flex-row gap-6 h-full min-h-[400px]">
            {/* Left side: Stores */}
            <div className="w-full md:w-1/3 xl:w-1/4 flex flex-col gap-3 overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10">
              <h2 className="text-white/50 text-xs font-bold uppercase tracking-widest sticky top-0 bg-black py-2 z-10">Partner Stores</h2>
              {applications.filter(app => app.store).map(app => {
                const store = app.store;
                const isSelected = selectedStoreId === store.id;
                const storeProducts = products.filter(p => p.store_id === store.id);
                return (
                  <div
                    key={store.id}
                    onClick={() => setSelectedStoreId(store.id)}
                    className={`p-4 rounded-2xl border-2 transition-colors cursor-pointer ${isSelected ? 'border-indigo-950 bg-indigo-950/50' : 'border-white/5 bg-[#000] hover:border-white/20'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-500/20' : 'bg-white/5'}`}>
                        <Building className={`w-5 h-5 ${isSelected ? 'text-indigo-400' : 'text-white/70'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-bold text-sm truncate">{store.store_name}</div>
                        <div className="text-white/50 text-xs truncate">@{store.store_handle}</div>
                      </div>
                      <div className="text-white font-bold text-xs bg-white/10 px-2 py-1 rounded shrink-0">
                        {storeProducts.length} items
                      </div>
                    </div>
                  </div>
                );
              })}
              {applications.filter(app => app.store).length === 0 && (
                <div className="text-white/50 text-sm text-center py-8 border-2 border-dashed border-white/5 rounded-2xl">
                  No active stores found.
                </div>
              )}
            </div>

            {/* Right side: Products */}
            <div className="w-full md:w-2/3 xl:w-3/4 flex flex-col bg-transparent border-[2px] border-white/5 rounded-3xl p-6 overflow-hidden">
              {!selectedStoreId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-black border-2 border-white/10 rounded-full flex items-center justify-center mb-6">
                    <Package className="w-10 h-10 text-white/30" />
                  </div>
                  <h3 className="text-white font-bold text-xl mb-2">Select a Store</h3>
                  <p className="text-white/50 text-sm max-w-sm">Choose a store from the list to view and manage its active product inventory.</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
                    <h3 className="text-white font-bold text-xl flex items-center gap-3">
                      <Package className="w-5 h-5 text-indigo-400" />
                      Store Inventory
                    </h3>
                    <div className="relative w-full md:w-72">
                      <Search className="w-4 h-4 text-white/50 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search by title or SKU..."
                        className="w-full bg-black border-[2px] border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white font-bold focus:outline-none focus:border-white/30 transition-colors"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-max [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/20">
                    {filteredProducts.filter(p => p.store_id === selectedStoreId).length > 0 ? (
                      filteredProducts.filter(p => p.store_id === selectedStoreId).map(product => (
                        <div key={product.id} className="bg-black border-[2px] border-white/5 rounded-2xl p-5 flex flex-col hover:border-indigo-950 hover:bg-indigo-950/20 transition-all group">
                          <div className="flex-1 min-w-0 mb-4">
                            <h3 className="text-white font-bold text-base truncate mb-1">{product.title}</h3>
                            <p className="text-white/40 font-bold text-xs truncate uppercase tracking-wider">SKU: {product.sku}</p>
                          </div>

                          <div className="flex justify-between items-end mb-5">
                            <div>
                              <div className="text-xs text-white/40 font-bold uppercase tracking-wider mb-1">Price</div>
                              <div className="text-white font-bold text-lg">{product.currency} {product.price}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-white/40 font-bold uppercase tracking-wider mb-1">Stock</div>
                              <div className={`text-base font-bold ${product.stock_quantity > 0 ? 'text-white' : 'text-rose-400'}`}>
                                {product.stock_quantity} units
                              </div>
                            </div>
                          </div>

                          <hr className="border-white/5 mb-4" />

                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${product.approval_status === 'approved' ? 'bg-white' : 'bg-yellow-500'}`}></div>
                              <div className="text-white/70 text-xs font-bold capitalize truncate">
                                {product.approval_status.replace(/_/g, ' ')}
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedProduct(product)}
                              className="px-5 py-2 bg-white text-black hover:bg-white/80 text-sm font-bold rounded-full cursor-pointer transition-colors shrink-0"
                            >
                              Get Details
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-16 flex flex-col items-center justify-center text-center">
                        <Package className="w-12 h-12 text-white/10 mb-4" />
                        <div className="text-white font-bold text-lg mb-1">No products found</div>
                        <div className="text-white/50 text-sm">Try adjusting your search or select another store.</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredApplications.map(application => {
              const bannerUrl = application.store_basics?.store_banner_url;
              return (
                <div key={application.id} className="bg-[#000] border-[2px] border-[#fff]/5 rounded-3xl overflow-hidden flex flex-col hover:border-[#fff]/5 transition-colors cursor-pointer group relative">

                  {/* Store Banner */}
                  {bannerUrl ? (
                    <div className="h-32 w-full bg-[#111] shrink-0">
                      <img src={bannerUrl} alt="Store Banner" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-6 w-full shrink-0"></div>
                  )}

                  <div className="p-5 pt-4 flex flex-col flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-bold text-md truncate">{application.business_profile?.business_name || application.store_basics?.store_name}</h3>
                        <p className="text-[#fff] font-medium text-xs truncate">Joined {new Date(application.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <hr className="border-[#fff]/5 border-2 my-5" />

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="border-r border-[#1a1a1a] pr-4">
                        <div className="text-[#fff]/50 text-xs font-medium mb-1">Sales Revenue</div>
                        <div className="text-white font-bold text-xl mb-1">---</div>
                        <div className="text-[#fff] text-xs font-medium">New Rating</div>
                      </div>
                      <div className="pl-2">
                        <div className="text-[#fff]/50 text-xs font-medium mb-1">Status</div>
                        <div className="text-white font-bold text-sm mb-1 capitalize">{application.application_status?.replace('_', ' ')}</div>
                        <div className={`text-xs font-medium text-[#fff]`}>
                          {application.first_product ? '1' : '0'} Products
                        </div>
                      </div>
                    </div>

                    <hr className="border-[#1a1a1a] mt-6 mb-6" />

                    {/* Action Button */}
                    <button
                      onClick={() => setSelectedApplication(application)}
                      className="w-full py-1.5 bg-white border-2 border-white/30 text-black hover:bg-white/90 text-sm font-bold rounded-full cursor-pointer transition-colors mt-auto"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              )
            })}
            {filteredApplications.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <Building className="w-8 h-8 text-[#666]" />
                </div>
                <h3 className="text-white font-bold text-lg mb-1">No Applications Found</h3>
                <p className="text-[#888] text-sm">There are no applications in this category right now.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <ApplicationDetailsModal
        application={selectedApplication}
        isOpen={!!selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        onUpdateStoreStatus={handleUpdateStoreStatus}
        onDeleteStore={handleDeleteStore}
        onDeleteApplication={handleDeleteApplication}
      />

      <ProductDetailsModal
        productId={selectedProduct?.id || null}
        isOpen={!!selectedProduct}
        onClose={() => { setSelectedProduct(null); fetchApplications(); }}
        onApprove={async (id, p) => { await approveProduct(id, p); fetchApplications(); }}
        onReject={async (id, p) => { await rejectProduct(id, p); fetchApplications(); }}
        onRequestChanges={async (id, p) => { await requestProductChanges(id, p); fetchApplications(); }}
        onPause={async (id, p) => { await pauseProduct(id, p); fetchApplications(); }}
        onResume={async (id, p) => { await resumeProduct(id, p); fetchApplications(); }}
        onArchive={async (id, p) => { await archiveProduct(id, p); fetchApplications(); }}
      />
      <UpdateDetailsModal
        isOpen={!!selectedUpdateId}
        updateId={selectedUpdateId}
        onClose={() => setSelectedUpdateId(null)}
        onApprove={async (id, payload) => {
          await approveAdminProductUpdate(id, payload);
          fetchApplications();
        }}
        onReject={async (id, payload) => {
          await rejectAdminProductUpdate(id, payload);
          fetchApplications();
        }}
      />
    </div>
  );
}
