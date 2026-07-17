"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, Package, ShoppingBag, Menu, Heart, ArrowUpRight, X, User, LogOut } from "lucide-react";
import Header from "./header";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../providers/auth-provider";
const MENU_DATA: Record<string, { categories: { title: string, links: string[] }[] }> = {
    "Discover": {
        categories: [
            {
                title: "New & Trending",
                links: ["New Arrivals", "Trending Now", "Best Sellers", "Limited Drops", "Back in Stock"]
            },
            {
                title: "Weird Finds",
                links: ["Strange Gadgets", "Useless but Cool", "Viral Products", "Desk Oddities", "Conversation Starters"]
            },
            {
                title: "Collectibles",
                links: ["Rare Objects", "Vintage Finds", "Antique Pieces", "Character Collectibles", "Limited Edition Items"]
            },
            {
                title: "Home & Lifestyle",
                links: ["Room Decor", "Desk Setup", "Kitchen Finds", "Lighting", "Storage & Organizers"]
            },
            {
                title: "Mystery & Deals",
                links: ["Mystery Boxes", "Under ₹499", "Under ₹999", "Bundle Deals", "Clearance Finds"]
            }
        ]
    },
    "Categories": {
        categories: [
            {
                title: "Gadgets & Tech",
                links: ["Mini Gadgets", "Phone Accessories", "Desk Tech", "LED & Lighting", "Smart Tools", "Audio Accessories"]
            },
            {
                title: "Collectibles & Rare",
                links: ["Vintage Items", "Antique Pieces", "Character Collectibles", "Limited Editions", "Coins & Miniatures", "Rare Objects"]
            },
            {
                title: "Home & Room",
                links: ["Room Decor", "Wall Decor", "Table Decor", "Lamps & Lights", "Storage Finds", "Kitchen Oddities"]
            },
            {
                title: "Fashion & Accessories",
                links: ["Caps & Beanies", "Bags & Pouches", "Keychains", "Sunglasses", "Watches", "Everyday Carry"]
            },
            {
                title: "Fun & Mystery",
                links: ["Mystery Boxes", "Toys & Fidgets", "Pranks & Gags", "Useless but Cool", "Viral Finds", "Gifts"]
            }
        ]
    },
    "Limited": {
        categories: [
            {
                title: "New Collections",
                links: ["New Arrivals", "This Week’s Finds", "Fresh Drops", "Trending Now", "Best Sellers"]
            },
            {
                title: "Weird & Viral",
                links: ["Weird Finds", "Viral Products", "Useless but Cool", "Conversation Starters", "Internet Famous"]
            },
            {
                title: "Rare & Vintage",
                links: ["Antique Finds", "Vintage Objects", "Rare Collectibles", "Limited Pieces", "One-of-One Finds"]
            },
            {
                title: "Home & Desk",
                links: ["Room Decor", "Desk Setup", "Shelf Objects", "Lighting Finds", "Kitchen Oddities"]
            },
            {
                title: "Gift Collections",
                links: ["Mystery Boxes", "Gifts Under ₹499", "Gifts Under ₹999", "Funny Gifts", "Collector Gifts"]
            }
        ]
    },
    "Blind Box": {
        categories: [
            {
                title: "By Theme",
                links: ["Tech Mystery", "Desk Setup Box", "Vintage Surprise", "Collectible Box", "Weird Oddities"]
            },
            {
                title: "By Price",
                links: ["Under ₹499", "Under ₹999", "Premium Box", "High-Roller Box", "Clearance Box"]
            },
            {
                title: "Pop Culture",
                links: ["Character Drops", "Manga Miniatures", "Retro Gaming", "Nostalgia Box", "Anime Collectibles"]
            },
            {
                title: "Hype & Lifestyle",
                links: ["Streetwear Mystery", "Sneaker Accessories", "Everyday Carry", "Hypebeast Essentials", "Minimalist Desk"]
            },
            {
                title: "Exclusive Drops",
                links: ["Limited Edition", "One-of-One Box", "Collab Drops", "Vault Release", "Seasonal Surprise"]
            }
        ]
    },
    "Top Finds": {
        categories: [
            {
                title: "Community Favorites",
                links: ["Most Wishlisted", "Highest Rated", "TikTok Viral", "Instagram Famous", "Best Reviews"]
            },
            {
                title: "Weirdest Picks",
                links: ["Strangest Oddities", "Useless Genius", "Questionable Choices", "Prank Items", "Why Does This Exist?"]
            },
            {
                title: "Editor's Choice",
                links: ["Staff Favorites", "Hidden Gems", "Premium Selects", "Design Excellence", "Unusually Worth It"]
            },
            {
                title: "Flash Steals",
                links: ["Deal of the Day", "Clearance Oddities", "Bundle Offers", "Under ₹99", "Last Chance Drops"]
            },
            {
                title: "Most Gifted",
                links: ["Funny Gifts", "Boyfriend Gifts", "Desk Presents", "Gag Gifts", "Secret Santa Picks"]
            }
        ]
    }
};

const NAV_LINKS = ["Discover", "Categories", "Limited", "Blind Box", "Top Finds"];

export default function Navbar() {
    const pathname = usePathname();

    // Do not render navbar on manage/admin routes
    if (pathname.startsWith("/manage")) return null;

    const isShopPage = pathname.startsWith("/shop") || pathname.startsWith("/cart");

    const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { openAuthModal } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 30);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleMouseEnter = (menu: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setHoveredMenu(menu);
        setActiveMenu(menu);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setHoveredMenu(null);
        }, 150);
    };

    const hasItems = hoveredMenu && activeMenu && MENU_DATA[activeMenu as keyof typeof MENU_DATA]?.categories?.length > 0;

    return (
        <>
            <div className={`w-full flex flex-col ${isShopPage ? 'relative z-50' : 'sticky top-0 z-[60]'} bg-white/70 backdrop-blur-sm border-b border-gray-100/50`}>
                <div className={`w-full transition-all duration-300 ease-in-out ${isScrolled ? 'h-0 opacity-0 overflow-hidden pointer-events-none' : 'h-9 opacity-100 overflow-visible'}`}>
                    <Header onOpenAuth={openAuthModal} />
                </div>

                {/* Backdrop Overlay */}
                <AnimatePresence>
                    {hasItems && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="absolute top-full left-0 w-full h-[100vh] bg-black/30 backdrop-blur-sm z-30"
                        />
                    )}
                </AnimatePresence>

                <nav className="w-full relative z-40">
                    <div className="max-w-7xl mx-auto w-full h-[60px] px-4 md:px-0 flex items-center justify-between">
                        {/* Left: Logo */}
                        <div className="flex-shrink-0 flex items-center z-50">
                            <Link href="/" className="hover:opacity-70 transition-opacity">
                                <Image
                                    src="/logo/wordmark.png"
                                    alt="Logo"
                                    width={100}
                                    height={24}
                                    className="h-6 w-auto object-contain brightness-0 dark:invert"
                                    priority
                                />
                            </Link>
                        </div>

                        {/* Center: Navigation Links (Desktop) */}
                        <div className="hidden lg:flex items-center space-x-6 text-[15px] font-medium absolute left-1/2 -translate-x-1/2 text-[#111] z-50 h-full">
                            {NAV_LINKS.map((link) => (
                                <div
                                    key={link}
                                    className="h-full flex items-center border-b-2 border-transparent hover:border-black transition-all cursor-pointer"
                                    onMouseEnter={() => handleMouseEnter(link)}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    <Link href="#" className="pb-1" onClick={(e) => e.preventDefault()}>
                                        {link}
                                    </Link>
                                </div>
                            ))}
                            <div
                                className="h-full flex items-center border-b-2 border-transparent hover:border-black transition-all cursor-pointer"
                                onMouseEnter={handleMouseLeave} // clear any mega menu
                            >
                                <Link href="#" className="pb-1 flex items-center gap-1 group">
                                    Track Order
                                    <ArrowUpRight className="w-3.5 h-3.5 text-gray-500 group-hover:text-black transition-colors" />
                                </Link>
                            </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center space-x-2 md:space-x-4 z-50 bg-transparent -mr-2">
                            {/* Search bar */}
                            <div
                                onClick={() => setIsSearchOpen(true)}
                                className="hidden sm:flex items-center bg-[#f5f5f5] rounded-full px-3 py-2 w-44 md:w-[200px] group hover:bg-[#e5e5e5] transition-colors cursor-pointer"
                            >
                                <button className="rounded-full hover:bg-gray-200 p-1 mr-1 pointer-events-none">
                                    <Search className="w-5 h-5 text-[#111] shrink-0" />
                                </button>
                                <input
                                    type="text"
                                    placeholder="Search"
                                    readOnly
                                    className="bg-transparent border-none outline-none w-full text-[15px] font-medium text-[#111] placeholder:text-gray-500 cursor-pointer pointer-events-none"
                                />
                            </div>

                            <button
                                onClick={() => setIsSearchOpen(true)}
                                className="sm:hidden p-2 hover:bg-gray-100 rounded-full"
                            >
                                <Search className="w-6 h-6 text-[#111]" />
                            </button>

                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors hidden sm:flex">
                                <Heart className="w-6 h-6 text-[#111]" />
                            </button>

                            <button className="p-2 mr-[-1px] hover:bg-gray-100 rounded-full transition-colors relative flex items-center justify-center">
                                <ShoppingBag className="w-6 h-6 text-[#111]" />
                                <span className="absolute top-0 right-0 bg-white text-[#111] text-[9px] font-bold rounded-full min-w-[16px] h-[16px] px-1 flex items-center justify-center border border-gray-300 shadow-sm">
                                    4
                                </span>
                            </button>

                            {/* Mobile Menu Toggle */}
                            <button className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors flex">
                                <Menu className="w-6 h-6 text-[#111]" />
                            </button>
                        </div>
                    </div>

                    {/* Mega Menu Dropdown */}
                    <AnimatePresence>
                        {hasItems && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="absolute top-[60px] left-0 w-full bg-white overflow-hidden z-40"
                                onMouseEnter={() => handleMouseEnter(hoveredMenu as string)}
                                onMouseLeave={handleMouseLeave}
                            >
                                <div className="max-w-7xl mx-auto px-10 py-10 flex justify-center gap-16 xl:gap-24">
                                    {MENU_DATA[activeMenu as keyof typeof MENU_DATA].categories.map((col, idx) => (
                                        <div key={idx} className="flex flex-col space-y-3 w-[180px]">
                                            <h4 className="text-[15px] font-medium text-[#111] mb-2">{col.title}</h4>
                                            {col.links.map((linkItem, lIdx) => (
                                                <Link key={lIdx} href="#" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
                                                    {linkItem}
                                                </Link>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </nav>
            </div>

            {/* Search Modal Overlay */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-start justify-center pt-24 px-4"
                        onClick={() => setIsSearchOpen(false)}
                    >
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ duration: 0.2, delay: 0.1 }}
                            className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center px-6 py-4 border-b border-gray-100">
                                <Search className="w-6 h-6 text-gray-400 mr-3" />
                                <input
                                    type="text"
                                    placeholder="Search for oddities, gadgets, and more..."
                                    className="flex-1 bg-transparent border-none outline-none text-lg font-medium text-[#111] placeholder:text-gray-400"
                                    autoFocus
                                />
                                <button
                                    onClick={() => setIsSearchOpen(false)}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors ml-2"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <div className="p-8 bg-gray-50/50">
                                <h4 className="text-xs font-bold text-black mb-4">Popular Searches</h4>
                                <div className="flex flex-wrap gap-2">
                                    {["Mystery Box", "Desk Setup", "Useless but Cool", "Viral Finds", "Keyboards", "Vintage"].map((tag) => (
                                        <button key={tag} className="px-4 py-2 bg-white border border-gray-100 rounded-full text-sm font-medium text-gray-600 hover:border-black/10 hover:text-black transition-colors">
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>


        </>
    );
}
