"use client";

import React from "react";
import Sidebar from "./components/sidebar";
import Header from "./components/header";
import Arena from "./components/arena";
import Footer from "@/components/main/footer";

export default function ShopPage() {
    return (
        <main className="min-h-screen bg-white pt-10">
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12 pt-10 mt-10">
                {/* Mobile Header (Shows Filters/Sort on small screens) */}
                <div className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-sm">
                    <Header />
                </div>

                <div className="flex w-full items-start">
                    {/* Sidebar Area - hidden on mobile */}
                    <div className="hidden md:block sticky top-4 h-[calc(100vh-16px)] z-30">
                        <Sidebar />
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 w-full pl-0 md:pl-8 lg:pl-12 min-h-screen pb-20">
                        {/* Desktop Header */}
                        <div className="hidden md:block sticky top-0 z-40 bg-white/90 backdrop-blur-sm pb-4 pt-2 -mt-2">
                            <Header />
                        </div>
                        <Arena />
                        <div className="mt-30">
                            <Footer />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
