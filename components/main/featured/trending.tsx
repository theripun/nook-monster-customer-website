import React from 'react';
import Image from 'next/image';

const TRENDING_ITEMS = [
    {
        id: 1,
        subtitle: "Audiophile Grade",
        title: "Studio Headphones",
        image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=1000&auto=format&fit=crop"
    },
    {
        id: 2,
        subtitle: "Smart Home",
        title: "AI Desktop Assistant",
        image: "https://images.unsplash.com/photo-1648923731727-8f300f9db4b2?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDR8fG1lY2hhbmljYWwlMjBrZXlib2FyZHxlbnwwfHwwfHx8MA%3D%3D"
    },
    {
        id: 3,
        subtitle: "Minimalist Setup",
        title: "Wireless Mechanical",
        image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=1000&auto=format&fit=crop"
    }
];

export default function TrendingSection() {
    return (
        <section className="w-full bg-white pb-16 md:pb-24 px-4 md:px-[100px] overflow-hidden">
            <div className="w-full">
                {/* Header */}
                <h2 className="text-3xl md:text-3xl font-medium mb-8 tracking-tight text-[#111]">
                    Trending
                </h2>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {TRENDING_ITEMS.map((item) => (
                        <div
                            key={item.id}
                            className="relative w-full aspect-[4/5] md:h-[450px] rounded-[32px] overflow-hidden group cursor-pointer"
                        >
                            {/* Image */}
                            <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col justify-end">
                                <span className="text-white/90 text-sm font-medium mb-1">
                                    {item.subtitle}
                                </span>
                                <h3 className="text-white text-2xl font-bold mb-6 tracking-tight">
                                    {item.title}
                                </h3>

                                <button className="self-start bg-white text-black px-6 py-2.5 rounded-full text-sm font-bold hover:bg-gray-200 transition-colors">
                                    Shop
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
