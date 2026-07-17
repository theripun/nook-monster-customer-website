"use client";

import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

import { usePathname } from 'next/navigation';

interface SidebarProps {
    className?: string;
}

export default function Sidebar({ className = "" }: SidebarProps) {
    const pathname = usePathname();
    const [sidebarTitle, setSidebarTitle] = useState("Featured");
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        gender: true,
        size: false,
        price: true,
        discount: true,
        productLabel: true,
        launchedIn: true,
        colour: true,
        sports: true,
        packSize: true,
    });

    useEffect(() => {
        const handleScroll = () => {
            const el = document.getElementById('all-products-section');
            if (el) {
                const rect = el.getBoundingClientRect();
                // If the section's top is in or above the upper half of the viewport
                if (rect.top < window.innerHeight * 0.6) {
                    setSidebarTitle("All Products (170)");
                } else {
                    setSidebarTitle("Featured");
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Check on initial load
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const colors = [
        { name: "Black", color: "#000000" },
        { name: "Blue", color: "#3B82F6" },
        { name: "Brown", color: "#8B4513" },
        { name: "Green", color: "#10B981" },
        { name: "Grey", color: "#6B7280" },
        { name: "Pink", color: "#F472B6" },
        { name: "Red", color: "#EF4444" },
        { name: "White", color: "#FFFFFF", border: true },
        { name: "Yellow", color: "#EAB308" },
    ];

    const categories = [
        { name: "Best Sellers", href: "/shop/category/best-sellers" },
        { name: "New Arrivals", href: "/shop/category/new-arrivals" },
        { name: "Mystery Boxes", href: "/shop/category/mystery-boxes" },
        { name: "Tech Oddities", href: "/shop/category/tech-oddities" },
        { name: "Rare Finds", href: "/shop/category/rare-finds" },
    ];

    return (
        <aside className={`w-full md:w-[230px] lg:w-[240px] flex-shrink-0 flex flex-col h-[calc(100vh-2rem)] sticky top-4 ${className}`}>
            <div className="h-10 mb-6 flex-shrink-0 flex items-center relative">
                <AnimatePresence mode="wait">
                    <motion.h2
                        key={sidebarTitle}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-2xl font-medium text-[#111] absolute left-0"
                    >
                        {sidebarTitle}
                    </motion.h2>
                </AnimatePresence>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent pr-4 pb-10">
                <div className="flex flex-col space-y-4 mb-8">
                    {categories.map((cat) => {
                        const isActive = pathname === cat.href;
                        return (
                            <Link
                                key={cat.name}
                                href={cat.href}
                                className={`text-[15px] transition-colors ${isActive ? 'text-black font-bold' : 'text-[#111] font-medium hover:text-gray-600'}`}
                            >
                                {cat.name}
                            </Link>
                        );
                    })}
                </div>

                <div className="border-t border-gray-200 pt-6 pb-6">
                    <button className="w-full py-2.5 px-4 rounded-full border border-[#111] text-sm font-medium text-[#111] hover:bg-gray-50 transition-colors">
                        Reset (1)
                    </button>
                </div>

                {/* Filters */}
                <div className="space-y-0">
                    {/* Gender Filter */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('gender')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Gender (1)</span>
                            {expandedSections.gender ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                        {expandedSections.gender && (
                            <div className="mt-4 space-y-3">
                                {['Boys', 'Girls', 'Men', 'Women'].map((item) => (
                                    <label key={item} className="flex items-center space-x-3 cursor-pointer group">
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${item === 'Men' ? 'bg-[#111] border-[#111]' : 'border-gray-300 group-hover:border-gray-500'}`}>
                                            {item === 'Men' && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                        </div>
                                        <span className="text-[16px] text-[#111]">{item}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Size Filter */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('size')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Size</span>
                            {expandedSections.size ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                    </div>

                    {/* Shop By Price Filter */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('price')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Shop By Price</span>
                            {expandedSections.price ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                        {expandedSections.price && (
                            <div className="mt-4 flex flex-col">
                                <span className="text-[15px] font-medium text-gray-600 mb-5">Select Price Range</span>
                                <div className="flex items-center space-x-3">
                                    <div className="relative flex-1">
                                        <label className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] text-gray-500 leading-none">Min. Amount</label>
                                        <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm outline-none focus:border-black" placeholder="₹" />
                                    </div>
                                    <span className="text-gray-400">-</span>
                                    <div className="relative flex-1">
                                        <label className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] text-gray-500 leading-none">Max. Amount</label>
                                        <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm outline-none focus:border-black" placeholder="₹" />
                                    </div>
                                </div>
                                <div className="h-1 w-full bg-gray-200 rounded relative mt-8 mb-4">
                                    <div className="absolute left-0 right-1/2 h-full bg-[#111] rounded"></div>
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-[4px] border-[#111] rounded-full shadow-sm cursor-pointer"></div>
                                    <div className="absolute right-1/2 top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-[4px] border-[#111] rounded-full shadow-sm cursor-pointer translate-x-1/2"></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Discount Filter */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('discount')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Discount</span>
                            {expandedSections.discount ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                        {expandedSections.discount && (
                            <div className="mt-4 space-y-3">
                                {['10% Off or more', '20% Off or more', '30% Off or more'].map((item) => (
                                    <label key={item} className="flex items-center space-x-3 cursor-pointer group">
                                        <div className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-colors group-hover:border-gray-500"></div>
                                        <span className="text-[16px] text-[#111]">{item}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Label */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('productLabel')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Product Label</span>
                            {expandedSections.productLabel ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                        {expandedSections.productLabel && (
                            <div className="mt-4 space-y-3">
                                {['New Arrivals', 'Bestseller', 'Members Exclusive'].map((item) => (
                                    <label key={item} className="flex items-center space-x-3 cursor-pointer group">
                                        <div className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-colors group-hover:border-gray-500"></div>
                                        <span className="text-[16px] text-[#111]">{item}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Launched In */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('launchedIn')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Launched In</span>
                            {expandedSections.launchedIn ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                    </div>

                    {/* Colour */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('colour')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Colour</span>
                            {expandedSections.colour ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                        {expandedSections.colour && (
                            <div className="mt-4 grid grid-cols-3 gap-y-4">
                                {colors.map((color) => (
                                    <div key={color.name} className="flex flex-col items-center cursor-pointer group">
                                        <div
                                            className={`w-7 h-7 rounded-full mb-1 transition-transform group-hover:scale-110 ${color.border ? 'border border-gray-300' : ''}`}
                                            style={{ backgroundColor: color.color }}
                                        />
                                        <span className="text-[12px] text-[#111]">{color.name}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sports */}
                    <div className="border-t border-gray-200 py-4">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('sports')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Sports</span>
                            {expandedSections.sports ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                    </div>

                    {/* Pack Size */}
                    <div className="border-t border-gray-200 py-4 border-b">
                        <button
                            className="flex items-center justify-between w-full text-left"
                            onClick={() => toggleSection('packSize')}
                        >
                            <span className="text-[16px] font-medium text-[#111]">Pack Size</span>
                            {expandedSections.packSize ? <ChevronUp className="w-5 h-5 text-[#111]" /> : <ChevronDown className="w-5 h-5 text-[#111]" />}
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
