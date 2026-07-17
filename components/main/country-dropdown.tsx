"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { COUNTRIES } from '@/components/constant/countries';

export default function CountryDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState("United States");
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-1.5 bg-transparent rounded-full text-[#424245] text-[11px] hover:bg-[#e8e8ed] hover:text-[#1d1d1f] transition-colors"
            >
                <Globe className="w-3 h-3" />
                <span className="font-medium">{selectedCountry}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute bottom-full right-0 mb-2 w-48 max-h-64 overflow-y-auto bg-white border border-[#d2d2d7] rounded-xl shadow-lg z-50 py-1 scrollbar-thin scrollbar-thumb-gray-300">
                    {COUNTRIES.map((country) => (
                        <button
                            key={country}
                            onClick={() => {
                                setSelectedCountry(country);
                                setIsOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-[11px] hover:bg-[#f5f5f7] transition-colors ${selectedCountry === country ? 'bg-[#f5f5f7] font-medium text-[#1d1d1f]' : 'text-[#424245]'}`}
                        >
                            {country}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
