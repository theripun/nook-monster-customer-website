"use client";

import React, { useRef, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import Link from "next/link";
import { getRelatedProducts, getPublicProducts } from "@/lib/api/buyer-api";
import { ProductCardSkeleton } from "@/components/ui/product-card-skeleton";

interface ProductCarouselProps {
    title: string;
    handle: string;
    type: string;
}

export default function ProductCarousel({ title, handle, type }: ProductCarouselProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        setLoading(true);
        if (type === 'related') {
            getRelatedProducts(handle, 12).then(res => {
                if (res.success) {
                    setProducts(res.data.items || []);
                }
                setLoading(false);
            }).catch(err => { console.error(err); setLoading(false); });
        } else {
            getPublicProducts(12, 'featured').then(res => {
                if (res.success) {
                    setProducts(res.data.items || []);
                }
                setLoading(false);
            }).catch(err => { console.error(err); setLoading(false); });
        }
    }, [handle, type]);

    const scroll = (direction: "left" | "right") => {
        if (scrollContainerRef.current) {
            const scrollAmount = 400;
            scrollContainerRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    return (
        <div className="w-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-[24px] font-medium text-[#111]">{title}</h2>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => scroll("left")}
                        className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6 text-[#111]" />
                    </button>
                    <button
                        onClick={() => scroll("right")}
                        className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                        <ChevronRight className="w-6 h-6 text-[#111]" />
                    </button>
                </div>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="min-w-[200px] w-[200px] md:min-w-[240px] md:w-[240px] lg:min-w-[280px] lg:w-[280px] snap-start flex-none">
                            <ProductCardSkeleton />
                        </div>
                    ))
                ) : products.map((product) => (
                    <div
                        key={product.id}
                        className="min-w-[200px] w-[200px] md:min-w-[240px] md:w-[240px] lg:min-w-[280px] lg:w-[280px] snap-start flex-none flex flex-col group cursor-pointer"
                    >
                        {/* Image Placeholder */}
                        <Link href={`/shop/product/${product.handle}`}>
                            <div className="w-full aspect-square bg-[#F6F6F6] mb-4 relative overflow-hidden flex items-center justify-center rounded">
                                {/* Heart Button */}
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        // add to favorites logic
                                    }}
                                    className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:bg-gray-50 transition-colors z-10"
                                >
                                    <Heart className="w-[22px] h-[22px] text-[#111]" strokeWidth={1.5} />
                                </button>
                                {product.primary_media ? (
                                    <img src={product.primary_media.url} alt={product.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-gray-400 font-medium text-sm">No Image</div>
                                )}
                            </div>
                        </Link>

                        {/* Product Info */}
                        <div className="flex flex-col">
                            <h3 className="text-[16px] font-medium text-[#111]">{product.title}</h3>
                            <p className="text-[16px] text-[#707072] mt-0.5">{product.store?.name || product.category?.name}</p>

                            <div className="mt-3 flex items-center gap-2">
                                <span className="text-[16px] font-medium text-[#111]">{product.pricing?.formatted_price}</span>
                                {product.pricing?.formatted_compare_at_price && product.pricing.amount_minor < product.pricing.compare_at_amount_minor && (
                                    <span className="text-[14px] text-gray-500 line-through">{product.pricing.formatted_compare_at_price}</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
