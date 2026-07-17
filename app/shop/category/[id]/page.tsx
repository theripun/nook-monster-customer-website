import React from "react";
import Sidebar from "../../components/sidebar";
import Header from "../../components/header";
import Arena from "../../components/arena";
import Footer from "@/components/main/footer";

export default async function CategoryPage({ params }: { params: { id: string } }) {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    // Convert id to Title Case
    const title = id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

    return (
        <main className="min-h-screen bg-white">
            <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12 pt-6 mt-10">
                {/* Mobile Header (Shows Filters/Sort on small screens) */}
                <div className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-sm mb-4">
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

                        {/* Horizontal Banner - Now in the Arena/Content Area */}
                        <div className="w-full h-[200px] md:h-[250px] bg-[#F6F6F6] rounded-xl mb-10 overflow-hidden relative flex flex-col items-center justify-center border border-gray-200 shadow-sm">
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 opacity-50"></div>
                            <div className="relative z-20 text-center px-4">
                                <h1 className="text-4xl md:text-5xl font-medium text-[#111] mb-3 tracking-tight">{title}</h1>
                                <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                                    Discover the latest and greatest in our exclusive {title.toLowerCase()} collection. Curated specially for you.
                                </p>
                            </div>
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
