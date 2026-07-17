"use client";

import React, { use, useEffect, useState } from "react";
import ImageGallery from "./components/image-gallery";
import ProductInfo from "./components/product-info";
import ProductAccordions from "./components/product-accordions";
import ProductCarousel from "./components/product-carousel";
import Footer from "@/components/main/footer";
import { getPublicProductByHandle } from "@/lib/api/buyer-api";

export default function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
    const { handle } = use(params);
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPublicProductByHandle(handle).then(res => {
            if (res.success) {
                setProduct(res.data.product);
            }
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [handle]);

    if (loading) {
        return <div className="min-h-screen bg-white pt-[120px] text-center">Loading...</div>;
    }

    if (!product) {
        return <div className="min-h-screen bg-white pt-[120px] text-center">Product not found.</div>;
    }

    return (
        <main className="min-h-screen bg-white pt-[60px]">
            <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-12 pt-4 pb-20">
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
                    {/* Left Column: Images (approx 60-65% width) */}
                    <div className="w-full lg:w-[65%] sticky top-12">
                        <ImageGallery media={product.media} />
                    </div>

                    {/* Right Column: Product Details (approx 35-40% width) */}
                    <div className="w-full lg:w-[35%] flex flex-col">
                        <ProductInfo product={product} />
                        <ProductAccordions product={product} />
                    </div>
                </div>

                {/* Bottom Section: Carousels */}
                <div className="mt-32 space-y-24">
                    <ProductCarousel title="Related Products" handle={handle} type="related" />
                    <ProductCarousel title="Recently Viewed" handle={handle} type="recent" />
                </div>
            </div>
            <Footer />
        </main>
    );
}
