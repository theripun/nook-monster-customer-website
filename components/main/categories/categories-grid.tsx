import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const CATEGORIES = [
    { id: 1, slug: "useful-finds", title: "Useful Finds", description: "Products that genuinely solve a small daily problem." },
    { id: 2, slug: "useless-but-cool", title: "Useless But Cool", description: "Things people don’t need, but still badly want." },
    { id: 3, slug: "weird-gadgets", title: "Weird Gadgets", description: "Strange tech, mini devices, tools, lights, and oddly smart products." },
    { id: 4, slug: "desk-setup", title: "Desk & Setup", description: "Desk toys, organizers, keyboard stuff, lamps, stands, mousepads, setup decor." },
    { id: 5, slug: "room-decor", title: "Room & Decor", description: "Lights, posters, shelves, rugs, wall pieces, aesthetic room items." },
    { id: 6, slug: "everyday-carry", title: "Everyday Carry", description: "Keychains, compact tools, wallets, bags, travel accessories, pocket gadgets." },
    { id: 7, slug: "mystery-boxes", title: "Mystery Boxes", description: "Surprise bundles around gadgets, weird finds, collectibles, desk items, and gifts." },
    { id: 8, slug: "collectibles", title: "Collectibles", description: "Figurines, art toys, limited drops, display pieces, nostalgia items." },
    { id: 9, slug: "retro-antique", title: "Retro & Antique", description: "Vintage-style decor, old-school items, nostalgic products, antique-looking finds." },
    { id: 10, slug: "funny-gifts", title: "Funny Gifts", description: "Meme products, prank items, weird mugs, silly desk items, gifting products." },
    { id: 11, slug: "kitchen-home-hacks", title: "Kitchen & Home Hacks", description: "Small useful tools for kitchen, cleaning, storage, drinkware, and daily home use." },
    { id: 12, slug: "tiny-tech", title: "Tiny Tech", description: "Mini speakers, cables, charging tools, LED gadgets, smart accessories." }
];

export default function CategoriesGrid() {
    return (
        <section className="w-full bg-white py-16 md:py-24 px-4 md:px-10 overflow-hidden font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-12">
                    <h2 className="text-3xl md:text-3xl font-medium tracking-tight text-[#111]">
                        Shop by Category
                    </h2>
                    <p className="text-gray-500 mt-4 text-lg max-w-2xl">
                        Explore our curated selection of oddities, gadgets, and everyday essentials.
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {CATEGORIES.map((category) => (
                        <Link
                            key={category.id}
                            href={`/category/${category.slug}`}
                            className="group block p-6 bg-gray-50 hover:bg-[#111] transition-all duration-300 rounded-[24px] border border-transparent hover:border-gray-800"
                        >
                            <div className="flex flex-col h-full min-h-[160px] justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-[#111] group-hover:text-white transition-colors mb-2">
                                        {category.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 group-hover:text-gray-400 transition-colors line-clamp-3">
                                        {category.description}
                                    </p>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 shadow-sm">
                                        <ArrowUpRight className="w-5 h-5 text-[#111]" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
