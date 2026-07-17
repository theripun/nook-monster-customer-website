"use client";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../providers/auth-provider";
import { LogOut, User, Package } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

interface HeaderProps {
    onOpenAuth?: () => void;
}

export default function Header({ onOpenAuth }: HeaderProps) {
    const { user, logout, successMessage } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <div className="w-full bg-[#f5f5f5] text-[#111] relative">
            <div className="max-w-7xl mx-auto w-full px-4 md:px-0 h-9 flex items-center justify-end text-xs font-semibold">
                <div className="flex items-center space-x-4 tracking-wide relative">

                    <Link href="#" className="hover:text-gray-500 transition-colors">Sell on nook.monster</Link>
                    <span className="text-[#000] font-bold">|</span>
                    <Link href="/account/support" className="hover:text-gray-500 transition-colors">Help</Link>
                    <span className="text-[#000] font-bold">|</span>

                    {user ? (
                        <div
                            className="relative flex items-center gap-2 cursor-pointer group py-1"
                            onMouseEnter={() => setIsDropdownOpen(true)}
                            onMouseLeave={() => setIsDropdownOpen(false)}
                        >
                            <span className="font-semibold">{user.full_name.split(' ')[0]}</span>
                            <div className="w-5 h-5 rounded-full overflow-hidden bg-gray-200 border border-gray-300">
                                <Image src={user.avatar_url} alt={user.full_name} width={20} height={20} className="w-full h-full object-cover" />
                            </div>

                            {/* User Dropdown */}
                            <AnimatePresence>
                                {isDropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 5 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-full pt-2 z-[100]"
                                    >
                                        <div className="w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden flex flex-col py-1">
                                            <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                                                <p className="text-sm font-semibold text-gray-900 truncate">{user.full_name}</p>
                                                <p className="text-xs text-gray-500 font-medium">{user.phone_number}</p>
                                            </div>
                                            <Link href="/account/profile" className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors">
                                                <User className="w-4 h-4 mr-2 text-gray-400" />
                                                My Profile
                                            </Link>
                                            <Link href="/account/my-orders" className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors">
                                                <Package className="w-4 h-4 mr-2 text-gray-400" />
                                                My Orders
                                            </Link>
                                            <button
                                                onClick={logout}
                                                className="flex items-center w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                                            >
                                                <LogOut className="w-4 h-4 mr-2 text-red-500" />
                                                Log out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <>
                            <button onClick={onOpenAuth} className="hover:text-gray-500 transition-colors font-semibold">Sign Up</button>
                            <span className="text-[#000] font-bold">|</span>
                            <button onClick={onOpenAuth} className="hover:text-gray-500 transition-colors font-semibold">Log In</button>
                        </>
                    )}

                </div>
            </div>

            {/* Success Toast Dropdown */}
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute right-4 top-12 z-[200] bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3"
                    >
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-semibold text-sm">{successMessage}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
