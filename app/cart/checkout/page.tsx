"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Heart, Minus, Plus, Ticket, ChevronRight, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import Footer from "@/components/main/footer";
import { AnimatePresence, motion } from "framer-motion";
import { getMe } from "@/lib/api/auth-api";
import { getBag, previewCheckout, removeBagItem, updateBagItemQuantity, placeOrder, simulatePaymentSuccess } from "@/lib/api/buyer-api";
import AddressModal from "@/components/main/address-modal";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const formatPrice = (price: number | string | undefined) => {
    if (price === undefined || price === null) return "0";
    return new Intl.NumberFormat('en-IN').format(Number(price));
  };

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successOrderNumber, setSuccessOrderNumber] = useState<string | null>(null);
  const [receiptEmail, setReceiptEmail] = useState<string>("");
  const [profileData, setProfileData] = useState<any>(null);
  const [bagData, setBagData] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const fetchProfile = async () => {
    try {
      const res = await getMe();
      if (res?.success) {
        setProfileData(res.data);
        if (res.data?.buyer?.email) {
          setReceiptEmail(res.data.buyer.email);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadBag = async () => {
    try {
      const bagRes = await getBag();
      if (bagRes?.success) {
        setBagData(bagRes.data);
      } else {
        setBagData({ items: [] });
      }
    } catch (e) {
      setBagData({ items: [] });
    }
  };

  const loadPreview = async () => {
    try {
      // Using default address for preview if available
      const addressId = profileData?.default_address?.id;
      const previewRes = await previewCheckout(addressId);
      if (previewRes?.success) {
        setPreviewData(previewRes.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const refreshAll = async () => {
    setIsLoading(true);
    await fetchProfile();
    await loadBag();
    setIsLoading(false);
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // When profile or bag changes, reload preview
  useEffect(() => {
    if (bagData) {
      loadPreview();
    }
  }, [bagData, profileData]);

  useEffect(() => {
    if (isPaymentModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isPaymentModalOpen]);

  const handleUpdateQty = async (itemId: string, qty: number, item: any) => {
    if (qty < 1) return;

    const maxQty = item.variant?.inventory_quantity ?? item.product?.inventory?.quantity;
    if (maxQty !== undefined && maxQty !== null && qty > maxQty) {
      setErrorMessage("Sorry, no more stock available for this item.");
      return;
    }

    // Optimistically update the UI
    setBagData((prev: any) => {
      if (!prev?.items) return prev;
      return {
        ...prev,
        items: prev.items.map((i: any) => i.id === itemId ? { ...i, quantity: qty } : i)
      };
    });

    const res = await updateBagItemQuantity(itemId, qty);
    if (!res?.success) {
      setErrorMessage(res?.message || "Failed to update quantity. The item might be out of stock.");
      await loadBag();
      await loadPreview();
    } else {
      // Sync softly in the background just to be safe
      loadBag().then(() => loadPreview());
    }
  };

  const handleRemove = async (itemId: string) => {
    // Optimistically update the UI
    setBagData((prev: any) => {
      if (!prev?.items) return prev;
      return {
        ...prev,
        items: prev.items.filter((i: any) => i.id !== itemId)
      };
    });

    await removeBagItem(itemId);
    loadBag().then(() => loadPreview());
  };

  const handlePay = async () => {
    if (!profileData?.default_address) {
      alert("Please add a delivery address first.");
      return;
    }
    setIsProcessing(true);
    const idempotencyKey = crypto.randomUUID();
    const orderRes = await placeOrder(profileData.default_address.id, idempotencyKey, undefined, 'simulated', receiptEmail);

    if (orderRes?.success) {
      console.log("✅ ORDER SUCCESS RESPONSE:", orderRes);
      const orderId = orderRes.data?.order?.id || orderRes.order?.id; // Try both just in case!
      console.log("✅ EXTRACTED ORDER ID:", orderId);

      if (!orderId) {
        alert("CRITICAL ERROR: orderId is missing from response. Please check console.");
        setIsProcessing(false);
        return;
      }

      const simIdempotency = crypto.randomUUID();
      const simRes = await simulatePaymentSuccess(orderId, simIdempotency);

      if (simRes?.success) {
        setIsProcessing(false);
        setIsPaymentModalOpen(false);
        setBagData({ items: [] });
        setSuccessOrderNumber(orderRes.data?.order?.order_number || "Confirmed");
      } else {
        alert("Payment simulation failed.");
        setIsProcessing(false);
      }
    } else {
      if (orderRes?.message !== 'Insufficient permissions' && orderRes?.message !== 'No session cookie provided' && orderRes?.statusCode !== 401 && orderRes?.statusCode !== 403) {
        alert(orderRes?.message || "Failed to place order.");
      }
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen pt-32 text-center text-lg">Loading...</div>;
  }

  const bagItems = bagData?.items || [];

  // Calculate pricing from scratch based on local bagItems for instant updates
  const localSubtotal = bagItems.reduce((acc: number, item: any) => {
    const price = item.variant?.price || item.product?.price || 0;
    return acc + (Number(price) * item.quantity);
  }, 0);

  // Shipping fee is 0 (Free shipping included in product price)
  const localShipping = 0;

  const pricing = {
    subtotal: localSubtotal,
    shipping_total: localShipping,
    grand_total: localSubtotal + localShipping
  };

  return (
    <>
      <div className="max-w-[1000px] mx-auto px-4 md:px-8 py-12 text-[#111]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-16">
          {/* Left Column - Bag */}
          <div>
            <h1 className="text-[22px] font-medium mb-6">Bag</h1>

            {bagItems.length === 0 ? (
              <div className="text-gray-500 py-10">Your bag is empty.</div>
            ) : (
              <div className="space-y-6">
                {bagItems.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-start border-b border-neutral-200 pb-8">
                    <div className="flex flex-col gap-4">
                      <div className="flex gap-6">
                        {/* Image Placeholder */}
                        <div className="w-[180px] h-[180px] bg-[#f5f5f5] flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                          {item.product?.primary_media?.url ? (
                            <img
                              src={item.product.primary_media.url}
                              alt={item.product.title}
                              className="w-full h-full object-cover mix-blend-multiply"
                            />
                          ) : (
                            <div className="text-xs text-gray-400">No Image</div>
                          )}
                        </div>
                        {/* Item Details */}
                        <div className="flex flex-col gap-0.5 mt-1">
                          <h3 className="font-semibold text-base text-[#111]">{item.product?.title}</h3>
                          <p className="text-[#757575] text-[15px]">{item.product?.category?.name || 'Product'}</p>

                          {item.selected_options_snapshot && typeof item.selected_options_snapshot === 'object' && Object.keys(item.selected_options_snapshot).length > 0 ? (
                            <div className="text-[#757575] text-[15px] mt-1">
                              {Object.entries(item.selected_options_snapshot).map(([k, v]) => (
                                <div key={k}>{k}: {v as string}</div>
                              ))}
                            </div>
                          ) : (
                            item.selected_options_snapshot ? <div className="text-red-500 text-[13px]">DEBUG: {JSON.stringify(item.selected_options_snapshot)}</div> : null
                          )}
                        </div>
                      </div>

                      {/* Actions (Under image) */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-between border border-[#ccc] rounded-full px-4 py-1.5 w-[110px] hover:border-black transition-colors">
                          <button
                            onClick={() => { if (item.quantity === 1) handleRemove(item.id); else handleUpdateQty(item.id, item.quantity - 1, item); }}
                            className="cursor-pointer hover:text-black text-[#111] flex items-center justify-center w-4 h-4"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-[15px] font-medium">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQty(item.id, item.quantity + 1, item)}
                            disabled={
                              (item.variant?.inventory_quantity !== undefined && item.quantity >= item.variant.inventory_quantity) ||
                              (item.product?.inventory?.quantity !== undefined && item.quantity >= item.product.inventory.quantity)
                            }
                            className={`flex items-center justify-center w-4 h-4 transition-colors ${((item.variant?.inventory_quantity !== undefined && item.quantity >= item.variant.inventory_quantity) ||
                              (item.product?.inventory?.quantity !== undefined && item.quantity >= item.product.inventory.quantity))
                              ? 'opacity-30 cursor-not-allowed'
                              : 'cursor-pointer hover:text-black text-[#111]'
                              }`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button onClick={() => handleRemove(item.id)} className="w-9 h-9 border border-[#ccc] rounded-full flex items-center justify-center text-[#111] hover:border-black transition-colors cursor-pointer">
                          <Trash2 className="w-[16px] h-[16px]" />
                        </button>
                      </div>
                    </div>

                    <p className="font-semibold text-[15px] whitespace-nowrap mt-1">₹ {formatPrice(item.variant?.price || item.product?.price)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Summary */}
          <div>
            <div className="sticky top-8">
              <h2 className="text-[22px] font-medium mb-6">Summary</h2>

              <div className="space-y-4 text-[15px]">
                <div className="flex justify-between">
                  <p className="text-[#111]">Bag Total</p>
                  <p className="font-medium text-[#111]">₹ {formatPrice(pricing?.subtotal)}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#111]">Sub Total</p>
                  <p className="font-medium text-[#111]">₹ {formatPrice(pricing?.subtotal)}</p>
                </div>
                <div className="flex justify-between items-center pb-2">
                  <p className="text-[#111]">Shipping Charges</p>
                  <p className="text-[#000] font-medium">{pricing?.shipping_total > 0 ? `₹ ${formatPrice(pricing.shipping_total)}` : 'Free'}</p>
                </div>

                <div className="border-t border-[#e5e5e5] pt-4 mt-2">
                  <div className="flex justify-between font-semibold text-base text-[#111]">
                    <p>You Pay</p>
                    <p>₹ {formatPrice(pricing?.grand_total)}</p>
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    disabled={bagItems.length === 0}
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="w-full bg-[#111] text-[#fff] hover:bg-black cursor-pointer transition-colors py-4 rounded-full font-medium text-[15px] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Proceed to Buy
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />

      {/* Split White Card Payment Modal */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm bg-black/40">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPaymentModalOpen(false)}
              className="absolute inset-0"
            />

            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-[900px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] z-10"
            >
              {/* Left side - Payment Form (Stripe-like) */}
              <div className="w-full md:w-[55%] p-8 md:p-10 flex flex-col bg-white overflow-y-auto max-h-[85vh] scrollbar-hide">
                <div className="flex items-center justify-between mb-8 md:mb-10">
                  <h2 className="text-xl font-semibold text-neutral-900">Payment</h2>
                  <button onClick={() => setIsPaymentModalOpen(false)} className="md:hidden p-2 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-8 flex-1">
                  {/* Contact Info */}
                  <div>
                    <h3 className="text-[15px] font-medium text-neutral-900 mb-3">Send order details & receipt to:</h3>
                    <div className="relative">
                      <input
                        type="email"
                        placeholder="Email address"
                        className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl font-semibold text-black placeholder-gray-400 focus:outline-none focus:border-black transition-all text-[14px]"
                        value={receiptEmail}
                        onChange={(e) => setReceiptEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-[15px] font-medium text-neutral-900">Delivery Address</h3>
                      <button
                        onClick={() => setIsAddressModalOpen(true)}
                        className="text-[13px] underline underline-offset-2 decoration-black/20 hover:text-black transition-colors font-medium cursor-pointer"
                      >
                        {profileData?.default_address ? 'Edit' : 'Add New Address'}
                      </button>
                    </div>
                    <div className="border border-black/10 rounded-xl p-4 bg-white relative">
                      {profileData?.default_address ? (
                        <>
                          <p className="font-semibold text-[14px] text-black mb-1">{profileData.default_address.full_name}</p>
                          <p className="text-[13px] text-neutral-500 font-medium">{profileData.default_address.address_line_1}</p>
                          {profileData.default_address.address_line_2 && (
                            <p className="text-[13px] text-neutral-500 font-medium">{profileData.default_address.address_line_2}</p>
                          )}
                          <p className="text-[13px] text-neutral-500 font-medium">
                            {profileData.default_address.city}, {profileData.default_address.state} {profileData.default_address.postal_code}
                          </p>
                          <p className="text-[13px] text-neutral-700 mt-2 font-semibold">{profileData.default_address.phone_number}</p>
                        </>
                      ) : (
                        <p className="text-[13px] text-neutral-500 font-medium italic">No address added yet.</p>
                      )}
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div>
                    <h3 className="text-[15px] font-medium text-neutral-900 mb-3">Payment Method</h3>
                    <div className="flex items-center gap-2 text-[13px] text-neutral-500 font-medium bg-transparent">
                      <span>In <span className="text-black underline cursor-pointer font-semibold">India</span>, we securely process all payments through</span>
                      <img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg" alt="Razorpay" className="h-3.5 opacity-90 relative top-[1px]" />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      onClick={handlePay}
                      disabled={isProcessing}
                      className="w-full bg-[#1d1d1f] text-white hover:bg-[#000000] py-3.5 rounded-none font-bold cursor-pointer flex justify-center items-center transition-colors text-[15px] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pay ₹ ${formatPrice(pricing?.grand_total)}`}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right side - Summary (Stripe style) */}
              <div className="w-full md:w-[45%] bg-[#000] p-8 md:p-10 flex flex-col border-l border-neutral-800 relative">
                <div className="hidden md:flex justify-end mb-8">
                  <button onClick={() => setIsPaymentModalOpen(false)} className="p-2 text-neutral-500 hover:text-white transition-colors rounded-full hover:bg-neutral-800 z-20">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col">
                  {/* Fading Scroll List */}
                  <div
                    className="space-y-5 mb-8 max-h-[350px] overflow-y-auto scrollbar-hide pb-8 pt-2 px-1 -mx-1 flex-1"
                    style={{ maskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)' }}
                  >
                    {bagItems.map((item: any) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="w-16 h-16 relative flex-shrink-0">
                          <div className="w-full h-full bg-neutral-900 rounded-md flex items-center justify-center border border-neutral-800 shadow-sm overflow-hidden">
                            {item.product?.primary_media?.url ? (
                              <img src={item.product.primary_media.url} alt={item.product.title} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-neutral-500 text-[10px] font-semibold text-center">No Img</span>
                            )}
                          </div>
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-neutral-700 rounded-full flex items-center justify-center text-white text-[12px] font-medium border-[2.5px] border-black z-20">
                            {item.quantity}
                          </div>
                        </div>
                        <div className="flex-1 flex justify-between items-start text-sm pt-0.5">
                          <div className="flex flex-col pr-4">
                            <span className="text-[14px] font-medium text-white leading-snug mb-1">{item.product?.title}</span>
                            {item.selected_options_snapshot && typeof item.selected_options_snapshot === 'object' && Object.values(item.selected_options_snapshot).map((val: any, idx) => (
                              <span key={idx} className="text-[#999] text-[13px] mt-0.5">{val}</span>
                            ))}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-medium text-white text-[14px]">₹</span>
                            <span className="font-semibold text-white text-[16px]">{formatPrice(Number(item.variant?.price || item.product?.price || 0) * item.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t-2 border-neutral-800 pt-5 space-y-3">
                    <div className="flex justify-between items-center text-[14px]">
                      <span className="text-neutral-400">Subtotal</span>
                      <span className="font-medium text-white">₹ {formatPrice(pricing?.subtotal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[14px]">
                      <span className="text-neutral-400">Shipping</span>
                      <span className="font-medium text-white">{pricing?.shipping_total > 0 ? `₹ ${formatPrice(pricing.shipping_total)}` : 'Free'}</span>
                    </div>
                  </div>

                  <div className="border-t-2 border-neutral-800 mt-5 pt-5 flex justify-between items-center">
                    <span className="text-[15px] font-semibold text-white">Total</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-neutral-400 text-[11px] font-semibold tracking-wide">INR</span>
                      <span className="font-semibold text-2xl tracking-tight text-white">₹ {formatPrice(pricing?.grand_total)}</span>
                    </div>
                  </div>
                </div>

                {/* White Logo Bottom Right */}
                {/* <div className="absolute bottom-6 right-6 z-10 pointer-events-none">
                  <img src="/logo/wordmark.png" alt="Nook" className="h-4 brightness-0 invert opacity-70" />
                </div> */}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Order Success Dialog */}
      <AnimatePresence>
        {successOrderNumber && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 backdrop-blur-md bg-black/60">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-[420px] bg-white rounded-3xl shadow-2xl p-8 md:p-10 flex flex-col items-center justify-center text-center z-10"
            >
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-[#111] mb-2">Order Confirmed!</h3>
              <p className="text-neutral-500 text-[15px] mb-8 leading-relaxed">
                Your payment was successful and your order <span className="font-semibold text-neutral-800">#{successOrderNumber}</span> is being processed.
              </p>

              <button
                onClick={() => {
                  setSuccessOrderNumber(null);
                  window.location.href = "/account/my-orders";
                }}
                className="w-full bg-black text-white py-4 rounded-xl font-semibold text-[15px] hover:bg-neutral-800 transition-colors shadow-lg shadow-black/10"
              >
                My Orders
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        initialData={profileData}
        onSuccess={refreshAll}
      />

      {/* Custom Error Dialog */}
      <AnimatePresence>
        {errorMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm bg-black/40">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setErrorMessage(null)}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-[400px] bg-white rounded-2xl shadow-xl p-6 md:p-8 flex flex-col items-center justify-center text-center z-10"
            >
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-5">
                <AlertCircle className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-xl font-bold text-[#111] mb-2">Limit Reached</h3>
              <p className="text-gray-500 text-sm mb-8 px-2">
                {errorMessage}
              </p>
              <button
                className="w-full cursor-pointer py-3 bg-[#111] text-white rounded-full font-medium text-[15px] hover:bg-black transition-colors"
                onClick={() => setErrorMessage(null)}
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
