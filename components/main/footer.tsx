import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FooterNotes } from '@/components/constant/note';
import CountryDropdown from '@/components/main/country-dropdown';

export default function Footer() {
    return (
        <footer className="w-full bg-[#f5f5f7] pt-10 pb-8 px-4 md:px-10 font-sans border-t border-gray-200">
            <div className="max-w-7xl mx-auto">
                {/* Notes Section */}
                <FooterNotes />

                {/* Divider */}
                <hr className="my-5 border-[#d2d2d7]" />

                {/* Links Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                    {/* Brand Line */}
                    <div className="col-span-2 md:col-span-1 flex flex-col space-y-3">
                        <Image
                            src="/logo/wordmark.png"
                            alt="nook logo"
                            width={150}
                            height={100}
                            className="object-contain"
                        />
                        <p className="text-[#424245] text-xs leading-relaxed">
                            Useful. Useless. Unusually worth it.
                        </p>
                    </div>

                    {/* Shop */}
                    <div>
                        <h3 className="text-[#1d1d1f] font-semibold text-xs mb-3">Shop</h3>
                        <ul className="space-y-2">
                            {["Useful Finds", "Useless But Cool", "Weird Gadgets", "Desk & Setup", "Room & Decor", "Mystery Boxes", "Collectibles", "Retro & Antique"].map(link => (
                                <li key={link}><Link href="#" className="text-[#424245] text-xs hover:text-[#1d1d1f] hover:underline transition-colors">{link}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-[#1d1d1f] font-semibold text-xs mb-3">Support</h3>
                        <ul className="space-y-2">
                            {["Track Order", "Shipping & Delivery", "Returns & Refunds", "Payment Protection", "Contact Support", "FAQs"].map(link => (
                                <li key={link}><Link href="#" className="text-[#424245] text-xs hover:text-[#1d1d1f] hover:underline transition-colors">{link}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="text-[#1d1d1f] font-semibold text-xs mb-3">Company</h3>
                        <ul className="space-y-2">
                            {["About nook", "How nook Works", "Sell on nook", "Trust & Safety", "Careers"].map(link => (
                                <li key={link}><Link href="#" className="text-[#424245] text-xs hover:text-[#1d1d1f] hover:underline transition-colors">{link}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal & Trust */}
                    <div>
                        <h3 className="text-[#1d1d1f] font-semibold text-xs mb-3">Legal</h3>
                        <ul className="space-y-2 mb-6">
                            {["Terms of Use", "Privacy Policy", "Refund Policy", "Seller Policy", "Shipping Policy"].map(link => (
                                <li key={link}><Link href="#" className="text-[#424245] text-xs hover:text-[#1d1d1f] hover:underline transition-colors">{link}</Link></li>
                            ))}
                        </ul>


                    </div>
                </div>

                {/* Divider */}
                <hr className="my-5 border-[#d2d2d7]" />

                {/* Bottom Footer Area */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
                    <p className="text-[#6e6e73] text-[11px]">
                        Copyright © 2026 Nook Monster, Intellaris Private Limited. All rights reserved.
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-2 items-center">
                        {["Privacy Policy", "Terms of Use", "Sales and Refunds", "Legal", "Site Map"].map((link, i, arr) => (
                            <React.Fragment key={link}>
                                <Link href="#" className="text-[#424245] text-[11px] hover:text-[#1d1d1f] hover:underline">
                                    {link}
                                </Link>
                                {i < arr.length - 1 && <span className="text-[#d2d2d7] text-[11px]">|</span>}
                            </React.Fragment>
                        ))}
                    </div>
                    <CountryDropdown />
                </div>
            </div>
        </footer>
    );
}
