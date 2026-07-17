"use client";

import React, { useState, useEffect } from "react";
import { Heart, Star, ShieldCheck, Truck, RotateCcw, Package, Info, AlertCircle, ChevronDown, BadgeCheck, Loader2, CheckCircle2, X, Plus, Minus } from "lucide-react";
import { resolveVariant, addToBag, getBag, updateBagItemQuantity, getProductStock } from "@/lib/api/buyer-api";
import { useAuth } from "@/components/providers/auth-provider";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

export default function ProductInfo({ product }: { product: any }) {
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [variantId, setVariantId] = useState<string | null>(null);
    const [variant, setVariant] = useState<any>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [showError, setShowError] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [bagItems, setBagItems] = useState<any[]>([]);
    const [realTimeStock, setRealTimeStock] = useState<number | null>(null);
    const [realTimeAvailability, setRealTimeAvailability] = useState<{
        status?: string;
        can_purchase?: boolean;
        message?: string;
    } | null>(null);
    const [notifyRequested, setNotifyRequested] = useState(false);
    const { openAuthModal } = useAuth();
    const router = useRouter();

    // Load bag items on mount
    useEffect(() => {
        const loadBag = async () => {
            try {
                const bagRes = await getBag();
                if (bagRes?.success) {
                    setBagItems(bagRes.data?.items || []);
                }
            } catch (e) {
                console.error(e);
            }
        };
        loadBag();
    }, []);

    // Fetch real-time stock whenever product or variant changes
    useEffect(() => {
        const fetchStock = async () => {
            console.log("Fetching real-time stock for product:", product.id, "variant:", variantId);
            try {
                const res = await getProductStock(product.id, variantId ?? undefined);
                console.log("Stock API response:", res);
                if (res.success && res.data) {
                    setRealTimeStock(res.data.available_quantity);
                    setRealTimeAvailability({
                        status: res.data.status,
                        can_purchase: res.data.can_purchase,
                        message: res.data.message,
                    });
                }
            } catch (e) {
                console.error("Failed to fetch real-time stock:", e);
            }
        };

        fetchStock();
        // Poll for stock changes every 5 seconds to keep it real-time
        const interval = setInterval(fetchStock, 5000);
        return () => clearInterval(interval);
    }, [product.id, variantId]);

    // Get real-time inventory message
    const getInventoryMessage = () => {
        if (!isPurchasable()) {
            return realTimeAvailability?.message || product.inventory?.message || "Sold Out";
        }
        const available = getAvailableStock();
        if (available <= 0) return "Sold Out";
        if (available <= 2) return `Only ${available} left`;
        return "In stock";
    };

    const handleOptionSelect = async (optionName: string, value: string) => {
        const newOptions = { ...selectedOptions, [optionName]: value };
        setSelectedOptions(newOptions);

        // Resolve variant if all options are selected
        const totalOptions = product.purchase_configuration?.options?.length || 0;
        if (Object.keys(newOptions).length === totalOptions) {
            const res = await resolveVariant(product.id, newOptions);
            if (res.success && res.data?.variant) {
                setVariantId(res.data.variant.id);
                setVariant(res.data.variant);
            } else {
                setVariantId(null);
                setVariant(null);
            }
        }
    };

    // Show marketplace availability. Bag contents do not reserve stock; payment success does.
    const getAvailableStock = () => {
        const available = realTimeStock ?? variant?.available_quantity ?? variant?.inventory_quantity ?? product.inventory?.quantity ?? 0;
        return Math.max(0, available);
    };

    const isPurchasable = () => {
        if (realTimeAvailability?.can_purchase === false) return false;
        if (product.inventory?.can_purchase === false) return false;
        if (variant?.inventory?.can_purchase === false || variant?.is_available === false) return false;
        return true;
    };

    const availableStock = getAvailableStock();
    const isOutOfStock = availableStock <= 0 || !isPurchasable();
    const hasReviews = product.rating && product.rating.total_reviews > 0;

    useEffect(() => {
        if (isOutOfStock && quantity !== 1) {
            setQuantity(1);
            return;
        }

        if (!isOutOfStock && quantity > availableStock) {
            setQuantity(Math.max(1, availableStock));
        }
    }, [availableStock, isOutOfStock, quantity]);

    const handleAddToBag = async () => {
        if (isOutOfStock) {
            setErrorMessage("Sold Out.");
            return;
        }

        const totalOptions = product.purchase_configuration?.options?.length || 0;
        if (totalOptions > 0 && Object.keys(selectedOptions).length < totalOptions) {
            setShowError(false);
            setTimeout(() => setShowError(true), 10);
            setTimeout(() => setShowError(false), 820);
            return;
        }

        // Check stock
        const availableStock = getAvailableStock();
        if (quantity > availableStock) {
            setErrorMessage(availableStock === 0
                ? "Sold Out."
                : `Sorry, only ${availableStock} item${availableStock !== 1 ? 's' : ''} left in stock.`);
            return;
        }

        setIsAdding(true);

        try {
            const bagRes = await getBag();
            let res;
            if (bagRes.success && bagRes.data?.bag?.items) {
                const existingItem = bagRes.data.bag.items.find(
                    (i: any) => i.product_id === product.id && i.variant_id === variantId
                );

                if (existingItem) {
                    res = await updateBagItemQuantity(existingItem.id, existingItem.quantity + quantity);
                } else {
                    res = await addToBag(product.id, variantId, quantity, [], selectedOptions);
                }
            } else {
                res = await addToBag(product.id, variantId, quantity, [], selectedOptions);
            }

            setIsAdding(false);
            if (res.success) {
                // Refresh bag items
                const updatedBagRes = await getBag();
                if (updatedBagRes?.success) {
                    setBagItems(updatedBagRes.data?.items || []);
                }
                setShowSuccessDialog(true);
            } else {
                if (res.message === 'No session cookie provided' || res.message === 'Insufficient permissions' || res.statusCode === 401 || res.statusCode === 403 || res.error === 'Unauthorized' || res.error === 'Forbidden') {
                    openAuthModal();
                } else {
                    setErrorMessage(res.message || 'Failed to add to bag');
                }
            }
        } catch (error) {
            setIsAdding(false);
            setErrorMessage('An error occurred. Please try again.');
        }
    };

    const handleNotifyMe = () => {
        setNotifyRequested(true);
    };

    return (
        <div className="flex flex-col w-full pr-0 md:pr-4 lg:pr-8 xl:pr-12">
            {/* Headers and Badges */}
            <div className="flex items-center gap-2 mb-2">
                {product.badges && product.badges.length > 0 && (
                    <h3 className="text-[#fff] font-bold px-4 py-1 bg-black w-fit text-[12px] uppercase tracking-wider">{product.badges[0].label || product.badges[0].code}</h3>
                )}
                {/* {product.condition && (
                    <span className="text-gray-800 font-bold px-3 py-1 bg-gray-200 text-[10px] uppercase tracking-wider rounded-sm">
                        {product.condition.label}
                    </span>
                )} */}
            </div>

            <h1 className="text-[28px] leading-[1.2] font-bold text-[#000] mb-1">{product.title}</h1>

            {product.subtitle && (
                <p className="text-[14px] font-normal text-gray-600 mb-2">{product.subtitle}</p>
            )}

            <div className="flex items-center gap-2 mb-4">
                <h2 className="text-[16px] font-semibold uppercase text-[#111]">{product.category?.name?.replace(/_/g, ' ') || product.store?.name}</h2>
                {hasReviews && (
                    <>
                        <span className="text-gray-300">|</span>
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-[14px] font-medium">{product.rating.average}</span>
                            <span className="text-[14px] text-gray-500 underline cursor-pointer">({product.rating.total_reviews} reviews)</span>
                        </div>
                    </>
                )}
            </div>

            <div className="mb-6">
                <p className="text-[20px] font-bold text-[#111] flex items-center gap-2">
                    {product.pricing?.formatted_price}
                    {product.pricing?.formatted_compare_at_price && product.pricing.amount_minor < product.pricing.compare_at_amount_minor && (
                        <span className="text-[16px] text-gray-500 line-through font-normal">{product.pricing.formatted_compare_at_price}</span>
                    )}
                    {product.pricing?.discount_percentage > 0 && (
                        <span className="text-[14px] text-black font-bold">({product.pricing.discount_percentage}% OFF)</span>
                    )}
                </p>
                <p className="text-[13px] text-gray-500">{product.pricing?.tax_inclusive ? 'Inclusive of all taxes' : 'Exclusive of taxes'}</p>
            </div>

            {/* Dynamic Options */}
            <div className="flex flex-col gap-5 mb-8">
                {product.purchase_configuration?.options?.map((option: any, optIdx: number) => (
                    <div key={optIdx} className="flex flex-col">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[14px] font-medium text-[#111] uppercase tracking-wide">{option.name}</span>
                            {option.name.toLowerCase() === 'size' && (
                                <button className="text-[12px] font-medium text-gray-500 hover:text-gray-800 underline">
                                    Size Guide
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setOpenDropdown(openDropdown === option.name ? null : option.name)}
                                className={`w-full px-4 py-2.5 flex items-center justify-between border rounded-full transition-colors ${openDropdown === option.name ? 'bg-white' : 'bg-white hover:bg-gray-50'} ${showError && !selectedOptions[option.name] ? 'border-black/10 animate-shake' : ''}`}
                            >
                                <span className={`text-[14px] ${selectedOptions[option.name] ? 'text-black font-medium' : 'text-gray-500'}`}>
                                    {selectedOptions[option.name] || `Select ${option.name}`}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${openDropdown === option.name ? 'rotate-180' : ''}`} />
                            </button>

                            {openDropdown === option.name && (
                                <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border rounded-lg z-50 overflow-hidden flex flex-col py-1">
                                    {option.values.map((v: any, i: number) => {
                                        const isSelected = selectedOptions[option.name] === v.value;
                                        return (
                                            <button
                                                key={i}
                                                type="button"
                                                disabled={!v.available}
                                                onClick={() => {
                                                    handleOptionSelect(option.name, v.value);
                                                    setOpenDropdown(null);
                                                }}
                                                className={`w-full text-left px-4 py-2 text-[14px] flex items-center justify-between transition-colors ${!v.available
                                                    ? 'text-gray-300 bg-white cursor-not-allowed'
                                                    : isSelected
                                                        ? 'bg-gray-50 text-black font-medium'
                                                        : 'text-gray-700 hover:bg-gray-50 hover:text-black'
                                                    }`}
                                            >
                                                {v.value}
                                                {!v.available && <span className="text-[12px] text-gray-400 font-normal">Out of Stock</span>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
                <div className="flex flex-col gap-2 mb-8">
                    <span className="text-[14px] font-medium text-[#111] uppercase tracking-wide">Quantity</span>
                    <div className="flex items-center border border-gray-300 rounded-full bg-white h-[50px] w-fit">
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="px-5 h-full flex items-center justify-center text-gray-500 hover:text-black transition-colors rounded-l-full"
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-[15px] font-medium text-center text-[#111]">{quantity}</span>
                        <button
                            onClick={() => {
                                if (quantity < availableStock) {
                                    setQuantity(quantity + 1);
                                }
                            }}
                            disabled={quantity >= availableStock}
                            className={`px-5 h-full flex items-center justify-center transition-colors rounded-r-full ${quantity >= availableStock ? 'opacity-30 cursor-not-allowed' : 'text-gray-500 hover:text-black'}`}
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 mb-10">
                {isOutOfStock ? (
                    <div className="flex flex-col gap-3">
                        <div className="w-full min-h-[60px] px-5 py-4 bg-white border border-gray-200 rounded-2xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-[#111] shrink-0" />
                            <div>
                                <p className="text-[15px] font-semibold text-[#111]">Sold Out</p>
                                <p className="text-[13px] text-gray-500">We can let you know when this item is available again.</p>
                            </div>
                        </div>
                        <button
                            onClick={handleNotifyMe}
                            className="w-full h-[60px] bg-[#111] cursor-pointer text-white rounded-full font-medium text-[16px] flex items-center justify-center hover:bg-black/80 transition-colors"
                        >
                            {notifyRequested ? "Notification Saved" : "Notify Me"}
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleAddToBag}
                        disabled={isAdding}
                        className="w-full h-[60px] bg-[#111] cursor-pointer text-white rounded-full font-medium text-[16px] flex items-center justify-center hover:bg-black/80 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isAdding ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add to Bag"}
                    </button>
                )}
                <button className="w-full h-[60px] cursor-pointer bg-white border border-gray-300 rounded-full font-medium text-[16px] text-[#111] flex items-center justify-center gap-2 hover:border-[#111] transition-colors">
                    Favourite <Heart className="w-5 h-5" />
                </button>
            </div>


            {/* Inventory & Limits */}
            <div className="mb-8 flex flex-col gap-1 text-[14px]">
                <div className="flex items-center gap-2 text-black">
                    <Package className="w-4 h-4" />
                    <span className="font-medium">{getInventoryMessage()}</span>
                </div>
                {/* {realTimeStock !== null && (
                    <div className="text-gray-500">
                        <span>Real-time stock: {realTimeStock}</span>
                    </div>
                )} */}
                {product.purchase_limits?.minimum_quantity > 1 && (
                    <div className="text-gray-500 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        <span>Minimum order quantity: {product.purchase_limits.minimum_quantity}</span>
                    </div>
                )}
                {product.origin && (
                    <div className="text-gray-500 flex items-center gap-2">
                        <span>Made in {product.origin.country_name}</span>
                    </div>
                )}
            </div>



            {/* Highlights & Description */}
            <div className="text-[15px] leading-[1.7] text-[#111] space-y-6 mb-10 pb-8 border-b border-gray-200">
                <p>{product.description || product.short_description}</p>
                {product.highlights && product.highlights.length > 0 && (
                    <ul className="list-disc pl-5 space-y-2">
                        {product.highlights.map((h: string, idx: number) => (
                            <li key={idx}>{h}</li>
                        ))}
                    </ul>
                )}
                {product.condition?.description && (
                    <div className="p-4 bg-gray-50 rounded-md text-[14px] text-gray-700 mt-4 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                        <p>{product.condition.description}</p>
                    </div>
                )}
            </div>

            {/* Shipping, Returns & Policies */}
            <div className="space-y-6 text-[14px] text-[#111]">
                {product.shipping_and_returns && (
                    <>
                        <div className="flex items-start gap-3">
                            <Truck className="w-5 h-5 shrink-0" />
                            <div>
                                <p className="font-medium">Shipping</p>
                                <p className="text-gray-600">{product.shipping_and_returns.dispatch_estimate?.display_text?.replace(/_/g, ' ')?.replace(/(\d)\s+(\d)/g, '$1-$2')}</p>
                                {product.shipping_and_returns.cod_available && (
                                    <p className="text-black font-bold mt-1">Cash on Delivery available</p>
                                )}
                            </div>
                        </div>

                        {product.shipping_and_returns.return?.allowed && (
                            <div className="flex items-start gap-3">
                                <RotateCcw className="w-5 h-5 shrink-0" />
                                <div>
                                    <p className="font-medium">Returns</p>
                                    <p className="text-gray-600">{product.shipping_and_returns.return.display_text}</p>
                                </div>
                            </div>
                        )}

                        {product.shipping_and_returns.care_instructions && (
                            <div className="flex items-start gap-3">
                                <Info className="w-5 h-5 shrink-0" />
                                <div>
                                    <p className="font-medium">Care Instructions</p>
                                    <p className="text-gray-600 mt-1 leading-relaxed">{product.shipping_and_returns.care_instructions}</p>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {product.policies?.payment_protection && (
                    <div className="flex items-start gap-3 mt-8">
                        <BadgeCheck className="w-6 h-6 text-white fill-black shrink-0 mt-0.5" />
                        <div>
                            <p className="font-medium text-[#111]">Nook Payment Protection</p>
                            <p className="text-gray-600 text-[14px] mt-1 leading-relaxed">
                                For your complete peace of mind, all funds are securely held in escrow via the Nook Credit System. Upon delivery, you are granted a 12-hour protection window to request a refund or replacement. Once this period concludes, payment is officially released to the seller.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex flex-col gap-4 p-5 bg-white border border-gray-200 rounded-xl">
                    <div className="flex flex-col gap-1.5">
                        <span className="text-[12px] text-gray-500 uppercase tracking-wide">Sold by</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[16px] font-bold text-[#111]">{product.store?.name}</span>
                            {product.store?.is_verified && (
                                <span className="flex items-center gap-1 text-[#111]">
                                    <BadgeCheck className="w-5 h-5 text-white fill-black shrink-0" />
                                </span>
                            )}
                        </div>
                    </div>
                    {product.store?.business_profile?.business_description && (
                        <p className="text-[14px] text-gray-600 leading-relaxed line-clamp-3">
                            {product.store.business_profile.business_description}
                        </p>
                    )}
                    <button className="w-full sm:w-auto px-6 py-2.5 bg-[#111] text-white text-[14px] font-medium rounded-full hover:bg-black transition-colors text-center">
                        Visit Store
                    </button>
                </div>
            </div>

            {/* Custom Success Dialog */}
            {showSuccessDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row w-full max-w-2xl overflow-hidden relative animate-in fade-in zoom-in duration-300">
                        <button
                            onClick={() => setShowSuccessDialog(false)}
                            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-black transition-colors z-10 bg-white/80 rounded-full"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Left Side: Product Details */}
                        <div className="w-full md:w-1/2 p-6 md:p-8 bg-white flex flex-col items-center justify-center border-b-3 md:border-b-0 md:border-r-3 border-gray-100">
                            <div className="w-32 h-32 md:w-40 md:h-40 relative rounded-xl overflow-hidden mb-4 bg-white">
                                {product.media && product.media.length > 0 ? (
                                    <img
                                        src={product.media[0].url}
                                        alt={product.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                                        <Package className="w-8 h-8" />
                                    </div>
                                )}
                            </div>
                            <h4 className="text-center font-semibold text-[#111] line-clamp-2 text-sm md:text-base">{product.title}</h4>
                            <p className="text-center font-bold text-sm mt-2">{product.pricing?.formatted_price}</p>

                            {Object.keys(selectedOptions).length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                                    {Object.entries(selectedOptions).map(([key, val]) => (
                                        <span key={key} className="text-xs bg-white px-2 py-1 rounded-md text-gray-600">
                                            <span className="font-medium text-gray-900">{key}:</span> {val as string}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Side: Success Message */}
                        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col items-center justify-center text-center bg-white">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-5">
                                <CheckCircle2 className="w-8 h-8 text-black" />
                            </div>
                            <h3 className="text-2xl font-bold text-[#111] mb-2">Added to Bag</h3>
                            <p className="text-gray-500 text-sm mb-8 px-2">
                                This item has been successfully added to your shopping bag.
                            </p>

                            <div className="flex flex-col gap-3 w-full mt-auto">
                                <button
                                    className="w-full cursor-pointer py-3.5 bg-[#111] text-white rounded-full font-medium text-[15px] hover:bg-black transition-colors"
                                    onClick={() => {
                                        setShowSuccessDialog(false);
                                        router.push('/cart/checkout');
                                    }}
                                >
                                    View Bag
                                </button>
                                <button
                                    className="w-full cursor-pointer py-3.5 bg-white border border-gray-200 text-[#111] rounded-full font-medium text-[15px] hover:bg-gray-50 transition-colors"
                                    onClick={() => setShowSuccessDialog(false)}
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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
                            <h3 className="text-xl font-bold text-[#111] mb-2">Sorry</h3>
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
        </div>
    );
}
