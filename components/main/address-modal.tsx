"use client";

import { useState, useEffect } from "react";
import { addAddress } from "@/lib/api/auth-api";
import { X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AddressModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData: any;
    onSuccess: () => void;
}

export default function AddressModal({ isOpen, onClose, initialData, onSuccess }: AddressModalProps) {
    const [isSavingAddress, setIsSavingAddress] = useState(false);
    const [addressForm, setAddressForm] = useState({
        full_name: "",
        phone_number: "",
        address_line_1: "",
        address_line_2: "",
        landmark: "",
        city: "",
        district: "",
        state: "",
        postal_code: "",
        country_code: "IN",
        address_type: "home"
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData?.default_address) {
                setAddressForm({
                    full_name: initialData.default_address.full_name || "",
                    phone_number: initialData.default_address.phone_number || "",
                    address_line_1: initialData.default_address.address_line_1 || "",
                    address_line_2: initialData.default_address.address_line_2 || "",
                    landmark: initialData.default_address.landmark || "",
                    city: initialData.default_address.city || "",
                    district: initialData.default_address.district || "",
                    state: initialData.default_address.state || "",
                    postal_code: initialData.default_address.postal_code || "",
                    country_code: initialData.default_address.country_code || "IN",
                    address_type: initialData.default_address.address_type || "home"
                });
            } else if (initialData?.buyer) {
                setAddressForm(prev => ({
                    ...prev,
                    full_name: initialData.buyer.full_name || "",
                    phone_number: initialData.buyer.phone_number || ""
                }));
            } else {
                setAddressForm({
                    full_name: "",
                    phone_number: "",
                    address_line_1: "",
                    address_line_2: "",
                    landmark: "",
                    city: "",
                    district: "",
                    state: "",
                    postal_code: "",
                    country_code: "IN",
                    address_type: "home"
                });
            }
        }
    }, [isOpen, initialData]);

    const handleAddressSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingAddress(true);
        try {
            const res = await addAddress(addressForm);
            if (res?.success) {
                onClose();
                onSuccess();
            } else {
                alert("Failed to save address");
            }
        } catch (error) {
            console.error("Failed to save address", error);
            alert("An error occurred while saving the address");
        } finally {
            setIsSavingAddress(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setAddressForm(prev => ({ ...prev, [name]: value }));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-black/20 backdrop-blur-md"
                        onClick={onClose}
                    />
                    
                    <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="relative w-full max-w-[650px] bg-white rounded-[24px] p-8 md:p-10 shadow-2xl overflow-hidden border-[3px] border-black/5"
                    >
                        <button 
                            onClick={onClose}
                            className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-100/80 transition-colors text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="max-h-[80vh] overflow-y-auto pr-2 -mr-2 scrollbar-hide">
                            <div className="mb-6">
                                <h2 className="text-[22px] font-semibold text-[#1d1d1f] mb-1 tracking-tight">
                                    {initialData?.default_address ? 'Edit Address' : 'Add New Address'}
                                </h2>
                                <p className="text-[#86868b] text-[14px]">
                                    Please enter your details below.
                                </p>
                            </div>

                            <form onSubmit={handleAddressSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Full Name *</label>
                                        <input 
                                            type="text" name="full_name" required
                                            value={addressForm.full_name} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Phone Number *</label>
                                        <input 
                                            type="tel" name="phone_number" required
                                            value={addressForm.phone_number} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[13px] font-medium text-[#111]">Address Line 1 *</label>
                                    <input 
                                        type="text" name="address_line_1" required
                                        value={addressForm.address_line_1} onChange={handleInputChange}
                                        placeholder="House/Flat No., Building Name, Street"
                                        className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black placeholder-gray-400 transition-all"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[13px] font-medium text-[#111]">Address Line 2</label>
                                    <input 
                                        type="text" name="address_line_2"
                                        value={addressForm.address_line_2} onChange={handleInputChange}
                                        placeholder="Area, Colony, Sector (Optional)"
                                        className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black placeholder-gray-400 transition-all"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Landmark</label>
                                        <input 
                                            type="text" name="landmark"
                                            value={addressForm.landmark} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Postal Code *</label>
                                        <input 
                                            type="text" name="postal_code" required
                                            value={addressForm.postal_code} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">City *</label>
                                        <input 
                                            type="text" name="city" required
                                            value={addressForm.city} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">District *</label>
                                        <input 
                                            type="text" name="district" required
                                            value={addressForm.district} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">State *</label>
                                        <input 
                                            type="text" name="state" required
                                            value={addressForm.state} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Address Type</label>
                                        <select 
                                            name="address_type"
                                            value={addressForm.address_type} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all appearance-none"
                                        >
                                            <option value="home">Home</option>
                                            <option value="work">Work</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[13px] font-medium text-[#111]">Country</label>
                                        <select 
                                            name="country_code"
                                            value={addressForm.country_code} onChange={handleInputChange}
                                            className="w-full px-3 py-3 bg-white border-[3px] border-black/5 rounded-xl text-[14px] focus:outline-none focus:border-black font-semibold text-black transition-all appearance-none"
                                        >
                                            <option value="IN">India</option>
                                            <option value="US">United States</option>
                                            <option value="UK">United Kingdom</option>
                                        </select>
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isSavingAddress}
                                    className="mt-6 flex items-center justify-center w-full py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 bg-[#1d1d1f] text-white hover:bg-[#000000] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSavingAddress ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Address'}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
