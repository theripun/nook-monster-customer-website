"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Heart, ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';

const TRENDING_ITEMS = [
    {
        id: 1,
        title: "Teenage Engineering OP-1",
        description: "Portable synthesizer, sampler, and controller in a sleek aluminum body.",
        price: 1299,
        image: "https://images.unsplash.com/photo-1524230659092-07f99a75c013?q=80&w=1000&auto=format&fit=crop"
    },
    {
        id: 2,
        title: "Custom Mechanical Board",
        description: "Tactile mechanical keyboard with custom keycaps and artisan switches.",
        price: 340,
        image: "https://images.unsplash.com/photo-1637243218672-d338945efdf7?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzh8fG1lY2hhbmljYWwlMjBrZXlib2FyZHxlbnwwfHwwfHx8MA%3D%3D"
    },
    {
        id: 3,
        title: "Vintage Film Camera",
        description: "Restored classic 35mm film camera with premium leather housing.",
        price: 450,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1000&auto=format&fit=crop"
    },
    {
        id: 4,
        title: "Carbon Fiber Drone",
        description: "Ultra-lightweight 4K racing drone with precision controls.",
        price: 890,
        image: "https://images.unsplash.com/photo-1524143986875-3b098d78b363?q=80&w=1000&auto=format&fit=crop"
    }
];

export default function NewFeaturedSection() {
    const [activeIndex, setActiveIndex] = useState(1);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % TRENDING_ITEMS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [isPaused]);

    return (
        <section className="w-full bg-white py-16 md:py-24 px-4 md:px-25 overflow-hidden">
            <div className="w-full">

                {/* Header Area */}
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl md:text-3xl font-medium mb-4 tracking-tight text-[#111]">
                        Featured</h2>
                </div>

                {/* Cards Container */}
                <div
                    className="flex w-full h-[400px] md:h-[460px] gap-2 md:gap-3"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    {TRENDING_ITEMS.map((item, index) => {
                        const isActive = activeIndex === index;
                        return (
                            <motion.div
                                key={`card-${item.id}`}
                                layout
                                onClick={() => setActiveIndex(index)}
                                animate={{
                                    flex: isActive ? 4 : 1
                                }}
                                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                                className={`relative h-full rounded-[24px] md:rounded-[32px] overflow-hidden cursor-pointer group bg-gray-100`}
                            >
                                {/* Image */}
                                <Image
                                    src={item.image}
                                    alt={item.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />

                                {/* Overlay Gradient for text readability */}
                                {isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none" />
                                )}

                                {/* Shopping Bag icon on top right (inactive) */}
                                {!isActive && (
                                    <div className="absolute top-4 right-4 md:top-6 md:right-6 bg-white/80 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                        <ShoppingBag className="w-4 h-4 text-black" />
                                    </div>
                                )}

                                {/* Shopping Bag icon on top right (active) */}
                                {isActive && (
                                    <div className="absolute top-4 right-4 md:top-6 md:right-6 bg-white w-12 h-12 rounded-full flex items-center justify-center shadow-md">
                                        <ShoppingBag className="w-5 h-5 text-black" />
                                    </div>
                                )}

                                {/* Progress Bar (only on active) */}
                                {isActive && !isPaused && (
                                    <motion.div
                                        className="absolute bottom-0 left-0 h-1 bg-white/60 z-20"
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 5, ease: "linear" }}
                                        key={`progress-${activeIndex}`} // force re-render on activeIndex change
                                    />
                                )}

                                {/* Content Overlay (only shown when active) */}
                                <AnimatePresence>
                                    {isActive && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, transition: { duration: 0.1 } }}
                                            transition={{ delay: 0.15 }}
                                            className="absolute bottom-5 left-0 w-full px-5 md:px-8 flex justify-between items-end"
                                        >
                                            <div className="max-w-[80%]">
                                                <h3 className="text-white text-xl md:text-2xl font-medium mb-1 tracking-tight drop-shadow-md">{item.title}</h3>
                                                <p className="text-white/80 text-xs md:text-sm font-light drop-shadow-md line-clamp-2">{item.description}</p>
                                            </div>
                                            <button className="w-8 h-8 md:w-10 md:h-10 bg-white/20 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-colors shrink-0 shadow-xl">
                                                <Heart className="w-3 h-3 md:w-4 md:h-4 fill-current" />
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Bottom Actions Row */}
                <div className="flex w-full gap-2 md:gap-3 mt-4">
                    {TRENDING_ITEMS.map((item, index) => {
                        const isActive = activeIndex === index;
                        return (
                            <motion.div
                                key={`action-${item.id}`}
                                layout
                                animate={{
                                    flex: isActive ? 4 : 1
                                }}
                                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                                className={`flex items-center gap-2 overflow-hidden`}
                            >
                                <div className="flex items-center gap-2 w-full h-10 md:h-12">
                                    {isActive ? (
                                        <button className="flex-1 cursor-pointer h-full flex items-center justify-between bg-[#000] text-white px-4 md:px-5 rounded-full hover:bg-[#1c1c1c] transition-colors min-w-[100px]">
                                            <span className="font-medium text-xs md:text-sm whitespace-nowrap tracking-tight">Buy now</span>
                                            <div className="w-6 h-6 md:w-7 md:h-7 bg-white rounded-full flex items-center justify-center shrink-0">
                                                <ArrowUpRight className="w-3 h-3 text-black" />
                                            </div>
                                        </button>
                                    ) : (
                                        <button className="h-full aspect-square flex items-center justify-center bg-[#1c1c1c] text-white rounded-full hover:bg-black transition-colors shrink-0 mx-auto">
                                            <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4" />
                                        </button>
                                    )}
                                    <div className={`${isActive ? 'w-[70px] md:w-[90px] px-2' : 'flex-1 min-w-[50px]'} h-full border border-gray-200 rounded-full flex items-center justify-center bg-white shrink-0`}>
                                        <span className="font-medium text-xs md:text-sm tracking-tight">${item.price}</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Footer counters and arrows */}
                <div className="flex justify-between items-center mt-10 px-2 text-black">
                    <div className="text-2xl font-medium tracking-tight">
                        {activeIndex + 1}<span className="text-gray-400 font-light">/{TRENDING_ITEMS.length}</span>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setActiveIndex((prev) => (prev - 1 + TRENDING_ITEMS.length) % TRENDING_ITEMS.length)}
                            className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                            onClick={() => setActiveIndex((prev) => (prev + 1) % TRENDING_ITEMS.length)}
                            className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                            <ArrowRight className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>

            </div>
        </section>
    );
}
