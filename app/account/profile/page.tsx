"use client";

import { useEffect, useState } from "react";
import { getMe, addAddress } from "@/lib/api/auth-api";
import Footer from "@/components/main/footer";
import { LogOut, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import AddressModal from "@/components/main/address-modal";

export default function ProfilePage() {
    const [profileData, setProfileData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { logout } = useAuth();

    // Address Modal State
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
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

    const fetchProfile = async () => {
        try {
            const res = await getMe();
            if (res?.success) {
                setProfileData(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch profile", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleLogout = async () => {
        await logout();
        window.location.href = "/";
    };

    if (isLoading) {
        return (
            <div className="max-w-[1000px] mx-auto px-4 md:px-8 py-12">
                <div className="animate-pulse flex flex-col gap-8">
                    <div className="h-8 bg-neutral-200 w-48 rounded"></div>
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-16">
                        <div className="space-y-6">
                            <div className="h-32 bg-neutral-200 rounded"></div>
                            <div className="h-32 bg-neutral-200 rounded"></div>
                        </div>
                        <div className="space-y-6">
                            <div className="h-48 bg-neutral-200 rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!profileData) {
        return (
            <div className="max-w-[1000px] mx-auto px-4 md:px-8 py-24 text-center min-h-[50vh] flex flex-col items-center justify-center">
                <h1 className="text-[22px] font-medium mb-4 text-[#111]">Authentication Required</h1>
                <p className="text-[#757575] mb-8 max-w-md mx-auto">Please log in to your account to view and manage your profile details.</p>
                <button className="bg-[#111] text-[#fff] hover:bg-black cursor-pointer transition-colors py-3 px-8 rounded-full font-medium text-[15px]">
                    Log In
                </button>
            </div>
        );
    }

    const { buyer, default_address, counts } = profileData;

    return (
        <>
            <div className="max-w-[1000px] mx-auto px-4 md:px-8 py-12 text-[#111]">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-[22px] font-medium">Profile</h1>
                    <button
                        onClick={handleLogout}
                        className="text-[14px] text-[#757575] hover:text-[#111] transition-colors flex items-center gap-2"
                    >
                        Log out
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-16">
                    {/* Left Column - Details */}
                    <div>
                        <div className="space-y-10">
                            {/* Personal Info */}
                            <div>
                                <h2 className="text-[18px] font-medium mb-6">Personal Information</h2>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
                                        <p className="text-[#757575] text-[15px]">Name</p>
                                        <p className="font-medium text-[15px]">{buyer.full_name || default_address?.full_name || 'Nook Member'}</p>
                                    </div>
                                    <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
                                        <p className="text-[#757575] text-[15px]">Phone Number</p>
                                        <p className="font-medium text-[15px]">{buyer.phone_number}</p>
                                    </div>
                                    {buyer.email && (
                                        <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
                                            <p className="text-[#757575] text-[15px]">Email Address</p>
                                            <p className="font-medium text-[15px]">{buyer.email}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Default Address */}
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-[18px] font-medium">Default Address</h2>
                                    {default_address && (
                                        <button
                                            onClick={() => setIsAddressModalOpen(true)}
                                            className="text-[14px] underline underline-offset-2 decoration-[#ccc] hover:text-[#111] transition-colors"
                                        >
                                            Edit
                                        </button>
                                    )}
                                </div>

                                {default_address ? (
                                    <div className="border border-[#e5e5e5] rounded-xl p-6 relative">
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-medium text-[15px]">{default_address.full_name}</p>
                                            <span className="text-[12px] bg-neutral-100 px-2 py-1 rounded uppercase tracking-wider text-neutral-600 font-medium">
                                                {default_address.address_type}
                                            </span>
                                        </div>
                                        <div className="text-[15px] text-[#757575] space-y-1 mt-3">
                                            <p>{default_address.address_line_1}</p>
                                            {default_address.address_line_2 && <p>{default_address.address_line_2}</p>}
                                            {default_address.landmark && <p>Landmark: {default_address.landmark}</p>}
                                            <p>{default_address.city}, {default_address.district ? `${default_address.district}, ` : ''}{default_address.state} {default_address.postal_code}</p>
                                            <p className="mt-2">{default_address.country_code === 'IN' ? 'India' : default_address.country_code}</p>
                                        </div>
                                        <p className="text-[15px] text-[#111] mt-4 flex items-center gap-2">
                                            {default_address.phone_number}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="border border-dashed border-[#ccc] rounded-xl p-8 text-center">
                                        <p className="text-[15px] text-[#757575] mb-4">You haven't added an address yet.</p>
                                        <button
                                            onClick={() => setIsAddressModalOpen(true)}
                                            className="text-[14px] font-medium underline underline-offset-2 hover:text-[#757575] transition-colors"
                                        >
                                            Add New Address
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Summary / Stats */}
                    <div>
                        <div className="sticky top-8">
                            <h2 className="text-[18px] font-medium mb-6">Activity</h2>

                            <div className="space-y-4 text-[15px]">
                                <div className="flex justify-between items-center py-3 border-b border-neutral-100">
                                    <p className="text-[#757575]">Cart Items</p>
                                    <p className="font-medium text-[#111]">{counts?.cart_items || 0}</p>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-neutral-100">
                                    <p className="text-[#757575]">Saved Items</p>
                                    <p className="font-medium text-[#111]">{counts?.favourites || 0}</p>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-neutral-100">
                                    <p className="text-[#757575]">Total Orders</p>
                                    <p className="font-medium text-[#111]">{counts?.orders || 0}</p>
                                </div>

                                <div className="pt-6 mt-4 flex flex-col gap-3">
                                    <Link href="/cart">
                                        <button className="w-full bg-[#111] text-[#fff] hover:bg-black cursor-pointer transition-colors py-4 rounded-full font-medium text-[15px]">
                                            Go to Cart
                                        </button>
                                    </Link>
                                    <Link href="/account/my-orders">
                                        <button className="w-full bg-white text-[#111] border border-neutral-200 hover:bg-neutral-50 cursor-pointer transition-colors py-4 rounded-full font-medium text-[15px]">
                                            My Orders
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />

            <AddressModal
                isOpen={isAddressModalOpen}
                onClose={() => setIsAddressModalOpen(false)}
                initialData={profileData}
                onSuccess={fetchProfile}
            />
        </>
    );
}
