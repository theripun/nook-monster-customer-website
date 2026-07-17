"use client";

import { ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const MESSAGES = [
    <div key="msg1" className="flex items-center justify-center space-x-2">
        <ShieldCheck className="w-5 h-5 text-black shrink-0" />
        <span>Your payment stays securely protected until the order is delivered, verified, and you are fully satisfied with the purchase.</span>
    </div>,
    <div key="msg2" className="flex items-center justify-center">
        <span>
            Enjoy 10% Off On The Nook Monster Exclusing New Arrivals. Use: <span className="font-bold underline decoration-2 underline-offset-2">NOOK10</span>
        </span>
    </div>
];

export default function Announcement() {
    const pathname = usePathname();
    const [currentIndex, setCurrentIndex] = useState(0);

    // Do not render announcement on manage/admin routes
    if (pathname.startsWith("/manage")) return null;

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % MESSAGES.length);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="w-full bg-[#f5f5f5] z-30 relative overflow-hidden">
            <div className="max-w-7xl mx-auto w-full h-10 px-4 md:px-10 flex items-center justify-center text-xs sm:text-[13px] font-medium text-[#111]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        className="absolute w-full flex justify-center"
                    >
                        {MESSAGES[currentIndex]}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
