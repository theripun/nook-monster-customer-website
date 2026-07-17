"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, BadgeCheck } from "lucide-react";

import { checkDeliveryOption } from "@/lib/api/buyer-api";

export default function ProductAccordions({ product }: { product: any }) {
    const [openAccordion, setOpenAccordion] = useState<string | null>("vendor");
    const [pincode, setPincode] = useState("");
    const [deliveryInfo, setDeliveryInfo] = useState<any>(null);
    const [checkingDelivery, setCheckingDelivery] = useState(false);

    const handleCheckDelivery = async () => {
        if (!pincode) return;
        setCheckingDelivery(true);
        try {
            const res = await checkDeliveryOption(product.handle, pincode);
            if (res.success) {
                setDeliveryInfo(res.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setCheckingDelivery(false);
        }
    };

    const toggle = (id: string) => {
        setOpenAccordion(openAccordion === id ? null : id);
    };

    return (
        <div className="w-full flex flex-col mt-12 pr-0 md:pr-4 lg:pr-8 xl:pr-12">
            {/* Delivery Check */}
            <div className="mb-10">
                <h3 className="text-[16px] font-medium text-[#111] mb-1">Check delivery date</h3>
                <p className="text-[15px] text-gray-500 mb-4">Enter pincode to know exact delivery dates/charges</p>

                <div className="relative mb-6">
                    <input
                        type="text"
                        placeholder="Pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full h-12 border-2 border-black/5 rounded-md px-4 text-[14px] outline-none focus:border-black/5 font-bold transition-colors"
                    />
                    <button onClick={handleCheckDelivery} disabled={checkingDelivery} className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-black cursor-pointer hover:underline font-medium">
                        {checkingDelivery ? "..." : "Check"}
                    </button>
                </div>
                {deliveryInfo && (
                    <div className="mb-4 text-[14px] text-white text-center font-medium bg-black p-3 rounded-full">
                        {deliveryInfo.serviceable ? deliveryInfo.estimated_delivery.display_text : "Not serviceable"}
                    </div>
                )}

                <div className="space-y-3">
                    {product.shipping_and_returns?.return?.allowed && (
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-[#111]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                            <span className="text-[15px] text-[#111] flex-1">{product.shipping_and_returns.return.display_text || 'Eligible for return'}</span>
                            <button className="text-[14px] cursor-pointer underline text-[#111]">Info</button>
                        </div>
                    )}
                    {product.shipping_and_returns?.cod_available && (
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-[#111]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 0 002 2z" />
                            </svg>
                            <span className="text-[15px] text-[#111] flex-1">Cash on delivery available</span>
                            <button className="text-[14px] cursor-pointer underline text-[#111]">Info</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-gray-200">
                {/* Vendor Details */}
                <div className="border-b border-gray-200">
                    <button
                        onClick={() => toggle("vendor")}
                        className="w-full flex items-center justify-between py-6 group"
                    >
                        <span className="text-[20px] font-medium text-[#111]">Vendor Details</span>
                        {openAccordion === "vendor" ? <ChevronUp className="w-6 h-6 text-[#111]" /> : <ChevronDown className="w-6 h-6 text-[#111]" />}
                    </button>

                    {openAccordion === "vendor" && (
                        <div className="pb-6 text-[15px] text-gray-500 space-y-4">
                            <div>
                                <p>Sold By</p>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <p className="text-[#111] font-medium">{product.store?.name}</p>
                                    {product.store?.is_verified && (
                                        <BadgeCheck className="w-4.5 h-4.5 text-white fill-black shrink-0" />
                                    )}
                                </div>
                            </div>
                            <div>
                                <p>Country Of Origin</p>
                                <p className="text-[#111]">{product.origin?.country_name || 'India'}</p>
                            </div>
                            {product.brand?.name && (
                                <div>
                                    <p>Brand</p>
                                    <p className="text-[#111]">{product.brand.name}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Return Policy */}
                <div className="border-b border-gray-200">
                    <button
                        onClick={() => toggle("return")}
                        className="w-full flex items-center justify-between py-6 group"
                    >
                        <span className="text-[20px] font-medium text-[#111]">Return And Exchange Policy</span>
                        {openAccordion === "return" ? <ChevronUp className="w-6 h-6 text-[#111]" /> : <ChevronDown className="w-6 h-6 text-[#111]" />}
                    </button>

                    {openAccordion === "return" && (
                        <div className="pb-6 text-[15px] text-[#111] leading-[1.6]">
                            <p>
                                {product.shipping_and_returns?.return?.allowed
                                    ? product.shipping_and_returns.return.display_text
                                    : "This product is not eligible for returns."}
                            </p>
                            {product.shipping_and_returns?.care_instructions && (
                                <p className="mt-4"><span className="font-medium">Care Instructions:</span> {product.shipping_and_returns.care_instructions}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
