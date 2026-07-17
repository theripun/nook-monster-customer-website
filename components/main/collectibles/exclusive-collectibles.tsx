'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ShoppingCart, Zap, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const COLLECTIBLES = [
    {
        id: 1,
        title: 'Track jacket',
        category: 'Outerwear',
        price: 30.00,
        images: [
            'https://images.unsplash.com/photo-1550639525-c97d455acf70?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 2,
        title: 'Urban Vest',
        category: 'Outerwear',
        price: 45.00,
        images: [
            'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1604644401890-0bd678c83788?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 3,
        title: 'Classic Sneakers',
        category: 'Footwear',
        price: 120.00,
        images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 4,
        title: 'Vintage Tee',
        category: 'Tops',
        price: 25.00,
        images: [
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 5,
        title: 'Denim Jacket',
        category: 'Outerwear',
        price: 85.00,
        images: [
            'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1550639525-c97d455acf70?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 6,
        title: 'Cargo Pants',
        category: 'Bottoms',
        price: 60.00,
        images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1604644401890-0bd678c83788?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 7,
        title: 'Bucket Hat',
        category: 'Accessories',
        price: 20.00,
        images: [
            'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 8,
        title: 'Graphic Hoodie',
        category: 'Tops',
        price: 75.00,
        images: [
            'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 9,
        title: 'Leather Belt',
        category: 'Accessories',
        price: 35.00,
        images: [
            'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 10,
        title: 'Runner Sneakers',
        category: 'Footwear',
        price: 130.00,
        images: [
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1550639525-c97d455acf70?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 11,
        title: 'Silver Chain',
        category: 'Accessories',
        price: 40.00,
        images: [
            'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 12,
        title: 'Windbreaker',
        category: 'Outerwear',
        price: 90.00,
        images: [
            'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1604644401890-0bd678c83788?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 13,
        title: 'Techwear Pants',
        category: 'Bottoms',
        price: 110.00,
        images: [
            'https://images.unsplash.com/photo-1604644401890-0bd678c83788?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 14,
        title: 'Oversized Sweater',
        category: 'Tops',
        price: 65.00,
        images: [
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop'
        ],
    },
    {
        id: 15,
        title: 'Crossbody Bag',
        category: 'Accessories',
        price: 45.00,
        images: [
            'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop'
        ],
    }
];

function CollectibleCard({ item, index }: { item: typeof COLLECTIBLES[0], index: number }) {
    const [activeStory, setActiveStory] = useState(0);
    const [keyPrefix, setKeyPrefix] = useState(0);

    const handleAnimationComplete = (i: number) => {
        if (i === activeStory) {
            if (activeStory === item.images.length - 1) {
                setKeyPrefix(k => k + 1);
                setActiveStory(0);
            } else {
                setActiveStory(prev => prev + 1);
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="relative shrink-0 w-[260px] md:w-[320px] h-[380px] md:h-[460px] rounded-[32px] overflow-hidden snap-center group"
        >
            {/* Background Images with Crossfade */}
            <div className="absolute inset-0 bg-gray-200">
                {item.images.map((img, i) => (
                    <Image
                        key={i}
                        src={img}
                        alt={`${item.title} image ${i + 1}`}
                        fill
                        className={`object-cover transition-opacity duration-500 ease-in-out ${i === activeStory ? 'opacity-100' : 'opacity-0'
                            }`}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority={i === 0}
                    />
                ))}
                {/* Gradient overlay for better text legibility */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80" />
            </div>

            {/* Story indicators */}
            <div className="absolute top-5 left-5 right-5 flex gap-1.5 z-10">
                {item.images.map((_, i) => (
                    <div key={`${keyPrefix}-${i}`} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden backdrop-blur-md">
                        <motion.div
                            className="h-full bg-white rounded-full"
                            initial={{ width: i < activeStory ? "100%" : "0%" }}
                            animate={{ width: i <= activeStory ? "100%" : "0%" }}
                            transition={{
                                duration: i === activeStory ? 3 : 0,
                                ease: "linear"
                            }}
                            onAnimationComplete={() => handleAnimationComplete(i)}
                        />
                    </div>
                ))}
            </div>

            {/* Bottom Info Card (Glassmorphism) */}
            <div className="absolute bottom-5 left-5 right-5 z-10">
                <div className="bg-black/5 backdrop-blur-sm border border-white/20 p-5 rounded-2xl flex flex-col gap-4">
                    <div>
                        <span className="inline-block px-2 py-0.5 bg-white/20 text-white text-[10px] uppercase font-bold tracking-wider rounded-full backdrop-blur-md mb-2 border border-white/10">
                            {item.category}
                        </span>
                        <h3 className="text-md font-semibold text-white tracking-tight mb-1">{item.title}</h3>
                        <p className="text-lg font-medium text-white/90">$ {item.price.toFixed(2)}</p>
                    </div>

                    {/* Buttons - Hidden by default, smooth reveal on hover */}
                    <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                        <div className="overflow-hidden">
                            <div className="flex gap-3 pt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                                <button className="flex-1 flex items-center justify-center gap-2 bg-white text-black py-3 rounded-xl font-semibold hover:bg-neutral-200 transition-colors active:scale-95 cursor-pointer">
                                    <Zap className="w-4 h-4 fill-current" />
                                    Buy Now
                                </button>
                                <button className="flex items-center justify-center bg-white/20 hover:bg-white/30 text-white p-3 rounded-xl font-medium transition-colors border border-white/10 active:scale-95 cursor-pointer">
                                    <ShoppingCart className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default function ExclusiveCollectibles() {
    return (
        <section className="w-full py-24 overflow-hidden">
            {/* Title section - remains constrained */}
            {/* Title section - remains constrained */}
            <div className="container mx-auto px-4 md:px-6 mb-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="max-w-2xl">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl md:text-3xl font-medium mb-4 tracking-tight text-[#111]"
                        >
                            Exclusive Collectibles
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-gray-600 text-md"
                        >
                            Explore limited drops of strange, rare, and handpicked finds. From unique gadgets to statement pieces and collectible objects, every item is selected to feel different. Once it’s gone, it’s gone.
                        </motion.p>
                    </div>

                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="cursor-pointer flex items-center justify-center space-x-2 rounded-full border border-gray-300 bg-black px-8 py-4 md:py-3 hover:bg-black/80 transition-colors w-full md:w-auto shrink-0 mb-1"
                    >
                        <span className="text-[13px] font-bold text-[#fff] uppercase tracking-wide">Shop Exclusive</span>
                        <ArrowRight className="w-4 h-4 text-[#fff]" />
                    </motion.button>
                </div>
            </div>

            {/* Scrollable cards container */}
            <div className="w-full relative">
                <div
                    className="flex overflow-x-auto gap-6 pb-8 pt-2 pl-4 sm:pl-[calc((100vw-640px)/2+1rem)] md:pl-[calc((100vw-768px)/2+1.5rem)] lg:pl-[calc((100vw-1024px)/2+1.5rem)] xl:pl-[calc((100vw-1280px)/2+1.5rem)] 2xl:pl-[calc((100vw-1536px)/2+1.5rem)] pr-4 md:pr-6 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent"
                >
                    {COLLECTIBLES.map((item, index) => (
                        <CollectibleCard key={item.id} item={item} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
}
