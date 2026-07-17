"use client";

import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { getPublicProducts } from '@/lib/api/buyer-api';
import { ProductCardSkeleton } from '@/components/ui/product-card-skeleton';

export default function Arena() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPublicProducts(24, 'featured').then((res) => {
            if (res.success) {
                setProducts(res.data.items || []);
            }
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    const featuredProducts = products.slice(0, 3);
    const allProducts = products;

    const ProductCard = ({ product }: { product: any }) => (
        <Link href={`/shop/product/${product.handle}`} className="group cursor-pointer flex flex-col">
            {/* Image Placeholder */}
            <div className="w-full aspect-square bg-[#F6F6F6] mb-3 relative overflow-hidden flex items-center justify-center rounded">
                {/* Heart Button */}
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        // toggle favorite logic here
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:bg-gray-50 transition-colors z-10"
                >
                    <Heart className="w-[22px] h-[22px] text-[#111]" strokeWidth={1.5} />
                </button>

                {product.primary_media ? (
                    <img src={product.primary_media.url} alt={product.primary_media.alt_text || product.title} className="w-full h-full object-cover" />
                ) : (
                    <div className="text-gray-400 font-medium text-sm">No Image</div>
                )}
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
                <h3 className="text-base font-medium text-[#111] group-hover:underline">{product.title}</h3>
                <p className="text-[15px] text-[#707072] mt-0.5 mb-2.5">{product.store?.name || product.category?.name || "Product"}</p>

                <div className="flex items-center">
                    <span className="text-base font-medium text-[#111]">{product.pricing?.formatted_price}</span>
                    {product.pricing?.formatted_compare_at_price && product.pricing.amount_minor < product.pricing.compare_at_amount_minor && (
                        <span className="text-[14px] text-gray-500 line-through ml-2">{product.pricing.formatted_compare_at_price}</span>
                    )}
                </div>
            </div>
        </Link>
    );

    return (
        <div className="w-full">
            {/* Featured Section */}
            <div className="mb-20">
                <h2 className="text-[24px] font-medium text-[#111] mb-6">Featured</h2>
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : featuredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12">
                        {featuredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-gray-500">No featured products found.</div>
                )}
            </div>

            {/* All Products Section with Scroll Animation */}
            <motion.div
                id="all-products-section"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="pt-4"
            >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-[24px] font-medium text-[#111]">All Products ({allProducts.length})</h2>
                </div>
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12">
                        {Array.from({ length: 9 }).map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12">
                        {allProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
