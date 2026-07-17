"use client";

import { useState, useEffect } from "react";
import {
  XCircle, Package, CheckCircle, AlertCircle, Loader2, Pause, Play, Archive,
  Box, Truck, Tag, DollarSign, Image as ImageIcon, Layers, AlignLeft, History, ClipboardList
} from "lucide-react";
import { getAdminProductDetails } from "@/lib/api/admin-api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

function SectionCard({ title, icon: Icon, children }: any) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
        <Icon className="w-4 h-4" /> {title}
      </h3>
      <div className={`bg-indigo-950/50 p-6 relative transition-all duration-300 ${expanded ? 'h-auto' : 'h-[320px] overflow-hidden'}`}>
        <div className="space-y-6">
          {children}
        </div>
        {!expanded && (
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-indigo-950/50 to-transparent flex items-end justify-center pb-4">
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

interface ProductDetailsModalProps {
  productId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, payload: any) => Promise<void>;
  onReject: (id: string, payload: any) => Promise<void>;
  onRequestChanges: (id: string, payload: any) => Promise<void>;
  onPause: (id: string, payload: any) => Promise<void>;
  onResume: (id: string, payload: any) => Promise<void>;
  onArchive: (id: string, payload: any) => Promise<void>;
}

export function ProductDetailsModal({
  productId,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onRequestChanges,
  onPause,
  onResume,
  onArchive
}: ProductDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [productData, setProductData] = useState<any>(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [changesMessage, setChangesMessage] = useState("");
  const [pauseReason, setPauseReason] = useState("");
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isChangesModalOpen, setIsChangesModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen && productId) {
      fetchProduct();
    } else {
      setProductData(null);
    }
  }, [isOpen, productId]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await getAdminProductDetails(productId!);
      if (res.success) {
        setProductData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (actionFn: () => Promise<void>) => {
    setActionLoading(true);
    try {
      await actionFn();
      onClose();
      setIsRejectModalOpen(false);
      setIsChangesModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("Action failed: " + (e as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;

  const product = productData?.product;
  const media = productData?.media || [];
  const options = productData?.options || [];
  const variants = productData?.variants || [];
  const attributes = productData?.attributes || [];
  const shipping = productData?.shipping;
  const reviewLogs = productData?.review_logs || [];
  const inventoryLogs = productData?.inventory_logs || [];

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent showCloseButton={false} className="sm:max-w-4xl md:max-w-5xl lg:max-w-6xl w-[95vw] bg-black text-white max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-white p-0 rounded-none border-none">
          <DialogHeader className="p-8 sticky top-[-1] bg-black backdrop-blur z-50 flex flex-row items-start justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                <Package className="w-6 h-6 text-[#fff]" />
                {product?.title || "Product Details"}
                {product?.is_featured && <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded ml-2">Featured</span>}
              </DialogTitle>
              <DialogDescription className="text-white mt-1">
                Product ID: <span className="font-semibold">{product?.id || productId}</span> • Submitted: <span className="font-semibold">{product?.submitted_at ? new Date(product.submitted_at).toLocaleString() : 'N/A'}</span>
              </DialogDescription>
            </div>
            <button onClick={onClose} className="p-2 bg-transparent hover:bg-transparent rounded-full transition-colors text-white hover:text-white/80 cursor-pointer z-[100]">
              <XCircle className="w-6 h-6" />
            </button>
          </DialogHeader>

          {loading ? (
            <div className="flex justify-center items-center h-60">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          ) : !product ? (
            <div className="text-center p-8 text-white/50">Product not found.</div>
          ) : (
            <div className="p-8 space-y-10">

              {/* Status & Review Section */}
              <div className="p-5 bg-indigo-950/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-white font-bold uppercase tracking-wider mb-1">Current Status</div>
                  <div className="text-lg font-bold text-[#fff] capitalize flex items-center gap-2">
                    {product.approval_status.replace(/_/g, ' ')}
                    <span className="text-xs px-2 py-1 bg-white/10 text-white rounded-full ml-2">
                      Listing: {product.listing_status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  {product.rejection_reason && (
                    <div className="text-sm mt-2 text-rose-500 font-bold">Rejection Reason: {product.rejection_reason}</div>
                  )}
                  {product.changes_request_message && (
                    <div className="text-sm mt-2 text-yellow-500 font-bold">Changes Requested: {product.changes_request_message}</div>
                  )}
                </div>

                <div className="flex flex-col md:flex-row items-center gap-3">
                  {product.approval_status === 'submitted_for_review' && (
                    <>
                      <button
                        onClick={() => handleAction(() => onApprove(product.id, { make_active: true, review_note: 'Approved by Admin' }))}
                        disabled={actionLoading}
                        className="w-full md:w-auto px-6 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                      >
                        <CheckCircle className="w-5 h-5" /> Approve
                      </button>
                      <button
                        onClick={() => setIsChangesModalOpen(true)}
                        disabled={actionLoading}
                        className="w-full md:w-auto px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                      >
                        <AlertCircle className="w-5 h-5" /> Request Changes
                      </button>
                      <button
                        onClick={() => setIsRejectModalOpen(true)}
                        disabled={actionLoading}
                        className="w-full md:w-auto px-6 py-2 bg-rose-900 hover:bg-rose-800 text-white font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                      >
                        <XCircle className="w-5 h-5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Management Actions */}
              {product.approval_status === 'approved' && (
                <div className="p-5 bg-black border-2 border-white/5 flex flex-col gap-4">
                  <div className="text-xs text-white font-bold uppercase tracking-wider">Product Management Actions</div>
                  <div className="flex flex-wrap items-center gap-3">
                    {product.listing_status === 'active' && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Reason for pausing..."
                          className="w-64 bg-neutral-900 border-none p-2 rounded-lg text-white focus:outline-none text-sm"
                          value={pauseReason}
                          onChange={(e) => setPauseReason(e.target.value)}
                        />
                        <button
                          onClick={() => handleAction(() => onPause(product.id, { reason: pauseReason }))}
                          disabled={actionLoading || !pauseReason}
                          className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2"
                        >
                          <Pause className="w-4 h-4" /> Pause
                        </button>
                      </div>
                    )}
                    {product.listing_status === 'paused_by_admin' && (
                      <button
                        onClick={() => handleAction(() => onResume(product.id, { review_note: 'Resumed by Admin' }))}
                        disabled={actionLoading}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2"
                      >
                        <Play className="w-4 h-4" /> Resume
                      </button>
                    )}
                    {product.listing_status === 'archived' ? (
                      <button
                        onClick={() => handleAction(() => onResume(product.id, { review_note: 'Unarchived by Admin' }))}
                        disabled={actionLoading}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2 ml-auto"
                      >
                        <Archive className="w-4 h-4" /> Unarchive
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAction(() => onArchive(product.id, { reason: 'Archived by Admin' }))}
                        disabled={actionLoading}
                        className="px-6 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none flex items-center gap-2 ml-auto"
                      >
                        <Archive className="w-4 h-4" /> Archive
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Basic Details */}
                <SectionCard title="Product Basics" icon={Box}>
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Title</div>
                      <div className="font-bold text-lg">{product.title}</div>
                      <div className="font-bold text-[#fff]">Handle: {product.handle}</div>
                    </div>
                    {product.subtitle && (
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Subtitle</div>
                        <div className="text-sm font-bold">{product.subtitle}</div>
                      </div>
                    )}
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Short Description</div>
                      <div className="text-sm font-bold">{product.short_description || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Full Description (HTML)</div>
                      <div className="text-sm bg-black p-4 border border-white/5 rounded-lg max-h-40 overflow-y-auto font-bold text-white/90" dangerouslySetInnerHTML={{ __html: product.description || "N/A" }} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Category</div>
                        <div className="text-sm font-bold capitalize">{product.category} {product.subcategory && `> ${product.subcategory}`}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Brand</div>
                        <div className="text-sm font-bold">{product.brand_name || "N/A"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Product Type</div>
                        <div className="text-sm font-bold">{product.product_type || "N/A"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Condition</div>
                        <div className="text-sm font-bold">{product.condition || "N/A"}</div>
                      </div>
                    </div>
                  </div>
                </SectionCard>

                {/* Pricing & Inventory */}
                <SectionCard title="Pricing & Inventory" icon={DollarSign}>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Selling Price</div>
                      <div className="text-2xl font-bold text-[#fff]">{product.currency} {product.price}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Compare at Price</div>
                      <div className="text-lg font-bold line-through">{product.compare_at_price ? `${product.currency} ${product.compare_at_price}` : "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Cost Price</div>
                      <div className="text-sm font-bold">{product.cost_price ? `${product.currency} ${product.cost_price}` : "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Tax Rate / HSN</div>
                      <div className="text-sm font-bold">{product.tax_rate || 0}% / {product.hsn_or_tax_code || "N/A"}</div>
                    </div>
                  </div>

                  <hr className="border-white/10 my-4" />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">SKU</div>
                      <div className="text-sm font-bold">{product.sku}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Barcode</div>
                      <div className="text-sm font-bold">{product.barcode || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Stock Quantity</div>
                      <div className="text-sm font-bold text-[#fff]">{product.stock_quantity}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Available / Reserved</div>
                      <div className="text-sm font-bold">{product.available_quantity} / {product.reserved_quantity}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Min/Max Order</div>
                      <div className="text-sm font-bold">{product.minimum_order_quantity} - {product.maximum_order_quantity || 'unlimited'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Low Stock Alert</div>
                      <div className="text-sm font-bold">{product.low_stock_threshold}</div>
                    </div>
                  </div>
                </SectionCard>

                {/* Media */}
                <div className="lg:col-span-2">
                  <SectionCard title="Media Files" icon={ImageIcon}>
                    {media.length > 0 ? (
                      <div className="flex gap-4 overflow-x-auto pb-4">
                        {media.sort((a: any, b: any) => a.sort_order - b.sort_order).map((m: any) => (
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
                    {options.length > 0 && (
                      <div className="mb-6">
                        <div className="text-xs text-white font-bold mb-2 uppercase">Options</div>
                        <div className="flex gap-4 flex-wrap">
                          {options.map((opt: any) => (
                            <div key={opt.id} className="bg-black px-4 py-2 rounded-lg border border-white/5">
                              <div className="text-sm font-bold text-[#fff] mb-1">{opt.name}</div>
                              <div className="text-xs font-bold flex gap-2">
                                {opt.values.map((v: string) => <span key={v} className="bg-white/10 px-2 py-1 rounded">{v}</span>)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="text-xs text-white font-bold mb-2 uppercase">Variants List ({variants.length})</div>
                      {variants.length > 0 ? (
                        <div className="overflow-x-auto rounded-xl border border-white/10 bg-transparent">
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
                              {variants.map((v: any) => (
                                <tr key={v.id} className="hover:bg-white/5 transition-colors">
                                  <td className="px-5 py-4">
                                    <div className="font-bold text-white">{v.title}</div>
                                    <div className="text-xs text-white/60 mt-1">
                                      {Object.entries(v.option_values || {}).map(([k, val]) => `${k}: ${val}`).join(' | ')}
                                    </div>
                                  </td>
                                  <td className="px-5 py-4">{v.sku}</td>
                                  <td className="px-5 py-4 text-[#fff] font-semibold">{product.currency} {v.price}</td>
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

                {/* Shipping & Delivery */}
                <SectionCard title="Shipping & Delivery" icon={Truck}>
                  {shipping ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Weight</div>
                        <div className="text-sm font-bold">{shipping.weight_value} {shipping.weight_unit}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Dimensions</div>
                        <div className="text-sm font-bold">{shipping.length}x{shipping.width}x{shipping.height} {shipping.dimension_unit}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Dispatch Time</div>
                        <div className="text-sm font-bold">{shipping.dispatch_time || "N/A"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Shipping Mode</div>
                        <div className="text-sm font-bold capitalize">{shipping.shipping_mode || "N/A"}</div>
                      </div>
                      <div className="col-span-2 mt-2">
                        <div className="text-xs text-white font-bold mb-2 uppercase">Policies & Care</div>
                        <div className="flex flex-wrap gap-2 text-xs font-bold">
                          {shipping.cod_allowed && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">COD Allowed</span>}
                          {shipping.fragile && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Fragile</span>}
                          {shipping.return_allowed ? <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Returnable ({shipping.return_window_days} days)</span> : <span className="bg-white/5 border border-white/10 text-white/70 px-3 py-1.5 rounded-full">No Returns</span>}
                          {shipping.exchange_allowed && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Exchange Allowed</span>}
                          {shipping.warranty_available && <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">Warranty Available</span>}
                        </div>
                      </div>
                      {shipping.warranty_description && (
                        <div className="col-span-2 mt-2">
                          <div className="text-xs text-white font-bold mb-1 uppercase">Warranty details</div>
                          <div className="text-sm font-bold">{shipping.warranty_description}</div>
                        </div>
                      )}
                      {shipping.care_instructions && (
                        <div className="col-span-2 mt-2">
                          <div className="text-xs text-white font-bold mb-1 uppercase">Care Instructions</div>
                          <div className="text-sm font-bold">{shipping.care_instructions}</div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm font-bold text-white/50">No shipping information</div>
                  )}
                </SectionCard>

                {/* Attributes */}
                <SectionCard title="Attributes & Specs" icon={Tag}>
                  {attributes.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {attributes.map((attr: any) => (
                        <div key={attr.id} className="bg-black p-4 rounded-xl border border-white/5">
                          <div className="text-xs text-white/70 font-bold uppercase">{attr.key}</div>
                          <div className="text-sm font-bold text-white mt-1">{attr.value}</div>
                          {attr.group_name && <div className="text-[10px] uppercase tracking-wider text-white/50 mt-2">Group: {attr.group_name}</div>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm font-bold text-white/50">No attributes available</div>
                  )}
                </SectionCard>

                {/* Review Logs Table */}
                <div className="lg:col-span-2">
                  <SectionCard title="Review & Action History" icon={History}>
                    {reviewLogs.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-white/10 bg-transparent">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-white/5 text-xs uppercase tracking-wider text-white">
                            <tr>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Date</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Action</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Actor</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Reason/Note</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium text-white/90">
                            {reviewLogs.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((log: any) => (
                              <tr key={log.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-5 py-4 whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                                <td className="px-5 py-4 capitalize font-semibold text-white">
                                  {log.action.replace(/_/g, ' ')}
                                </td>
                                <td className="px-5 py-4 capitalize">
                                  <span className="bg-white/10 px-2 py-1 rounded text-xs">
                                    {log.actor_role}
                                  </span>
                                </td>
                                <td className="px-5 py-4">
                                  {log.reason || <span className="text-white/30">-</span>}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-white/50">No history logs available</div>
                    )}
                  </SectionCard>
                </div>

                {/* Inventory Logs Table */}
                <div className="lg:col-span-2">
                  <SectionCard title="Inventory Logs" icon={ClipboardList}>
                    {inventoryLogs.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-white/10 bg-transparent">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-white/5 text-xs uppercase tracking-wider text-white">
                            <tr>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Date</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Action</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Before &rarr; After</th>
                              <th className="px-5 py-4 font-bold border-b border-white/10">Reason</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium text-white/90">
                            {inventoryLogs.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((log: any) => (
                              <tr key={log.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-5 py-4 whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                                <td className="px-5 py-4 capitalize font-semibold text-white">
                                  {log.action.replace(/_/g, ' ')}
                                </td>
                                <td className="px-5 py-4">
                                  <span className="text-white/60">{log.quantity_before}</span> &rarr; <span className="text-white font-bold">{log.quantity_after}</span>
                                  <span className={`ml-2 text-xs ${log.delta > 0 ? 'text-green-400' : 'text-rose-400'}`}>
                                    ({log.delta > 0 ? '+' : ''}{log.delta})
                                  </span>
                                </td>
                                <td className="px-5 py-4">
                                  {log.reason || <span className="text-white/30">-</span>}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-white/50">No inventory modifications yet.</div>
                    )}
                  </SectionCard>
                </div>

              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={isRejectModalOpen} onOpenChange={setIsRejectModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-indigo-950/50 text-white p-8 rounded-none border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Reject Product</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Please provide a reason for rejecting this product.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <textarea
              placeholder="Enter rejection reason..."
              className="w-full bg-neutral-950 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-white/20 min-h-[120px] font-bold"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-4">
              <button onClick={() => setIsRejectModalOpen(false)} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none">
                Cancel
              </button>
              <button onClick={() => handleAction(() => onReject(product.id, { rejection_reason: rejectReason, rejection_code: 'violation' }))} disabled={actionLoading || !rejectReason} className="flex-1 py-3 bg-rose-950 hover:bg-rose-950/50 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none">
                Confirm Reject
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Changes Modal */}
      <Dialog open={isChangesModalOpen} onOpenChange={setIsChangesModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-indigo-950/50 text-white p-8 rounded-none border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-yellow-500">Request Changes</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Explain what the partner needs to fix before this product can be approved.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <textarea
              placeholder="Enter details..."
              className="w-full bg-neutral-950 border border-yellow-500/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500/20 min-h-[120px] font-bold"
              value={changesMessage}
              onChange={(e) => setChangesMessage(e.target.value)}
            />
            <div className="flex gap-4">
              <button onClick={() => setIsChangesModalOpen(false)} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none">
                Cancel
              </button>
              <button onClick={() => handleAction(() => onRequestChanges(product.id, { message: changesMessage }))} disabled={actionLoading || !changesMessage} className="flex-1 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none">
                Send Request
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
