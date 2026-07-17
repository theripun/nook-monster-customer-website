"use client";

import React, { useState, useRef, MouseEvent } from "react";

export default function ImageGallery({ media }: { media: any[] }) {
    const images = media && media.length > 0 ? [...media].sort((a, b) => a.sort_order - b.sort_order).map(m => m.url) : [];

    const [activeIndex, setActiveIndex] = useState(0);
    const [showZoom, setShowZoom] = useState(false);
    const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
    const [glassStyle, setGlassStyle] = useState<React.CSSProperties>({});

    const imageContainerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current) return;
        const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();

        // Calculate percentages for background position
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;

        // Calculate coordinates for the glass position (center the glass on cursor)
        const glassX = e.clientX - left;
        const glassY = e.clientY - top;

        setZoomStyle({
            backgroundImage: `url(${images[activeIndex]})`,
            backgroundPosition: `${x}% ${y}%`,
            backgroundSize: `${width * 2}px ${height * 2}px`, // 2x Magnification
            backgroundRepeat: 'no-repeat'
        });

        setGlassStyle({
            left: `${glassX}px`,
            top: `${glassY}px`,
            transform: 'translate(-50%, -50%)',
        });
    };

    return (
        <div className="flex gap-4 md:gap-6 relative w-full items-start">
            {/* Thumbnails (Hidden on mobile) */}
            <div className="hidden md:flex w-[60px] lg:w-[70px] flex-col gap-3 overflow-y-auto scrollbar-none pr-1 z-10 sticky top-0">
                {images.map((img, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveIndex(idx)}
                        className={`relative w-full aspect-square rounded-md overflow-hidden bg-transparent ${activeIndex === idx ? "opacity-100" : "opacity-60 hover:opacity-100 transition-opacity"}`}
                    >
                        {/* Thumbnail Image */}
                        <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                    </button>
                ))}
            </div>

            {/* Main Image Container */}
            <div
                className="flex-1 relative flex items-start justify-center bg-transparent group max-w-[500px]"
                ref={imageContainerRef}
                onMouseEnter={() => setShowZoom(true)}
                onMouseLeave={() => setShowZoom(false)}
                onMouseMove={handleMouseMove}
                style={{ cursor: showZoom ? 'none' : 'default' }}
            >
                {/* Main Image */}
                {images.length > 0 ? (
                    <img src={images[activeIndex]} alt="Main product image" className="w-full h-auto object-contain block" />
                ) : (
                    <div className="text-gray-400 font-medium h-40 flex items-center justify-center">No Images Available</div>
                )}

                {/* Mobile pagination dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex md:hidden items-center gap-2">
                    {images.map((_, idx) => (
                        <div
                            key={idx}
                            className={`w-2 h-2 rounded-full ${activeIndex === idx ? "bg-[#111]" : "bg-gray-300"}`}
                        />
                    ))}
                </div>

                {/* Magnifying Glass overlay */}
                {showZoom && images.length > 0 && (
                    <div
                        className="hidden lg:block absolute z-50 pointer-events-none rounded-full border border-gray-200 shadow-xl"
                        style={{
                            ...zoomStyle,
                            ...glassStyle,
                            width: '240px',
                            height: '240px',
                            backgroundColor: 'white'
                        }}
                    />
                )}
            </div>
        </div>
    );
}
