"use client";

import React from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';

export default function Header() {
    return (
        <div className="w-full flex items-center justify-end py-4 mb-4">
            <div className="flex items-center space-x-8">
                <button className="flex items-center space-x-2 text-[16px] font-medium text-[#111] hover:text-gray-600 transition-colors">
                    <span>Hide Filters</span>
                    <SlidersHorizontal className="w-[18px] h-[18px]" />
                </button>
                <button className="flex items-center space-x-1 text-[16px] font-medium text-[#111] hover:text-gray-600 transition-colors">
                    <span className="text-[#111] font-normal mr-1">Sort By:</span>
                    <span>Featured</span>
                    <ChevronDown className="w-4 h-4 ml-1" />
                </button>
            </div>
        </div>
    );
}
