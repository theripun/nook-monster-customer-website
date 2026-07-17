'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const Cluster = ({ x, y }: { x: number, y: number }) => (
    <g transform={`translate(${x}, ${y})`}>
        <circle cx="2" cy="2" r="1.5" />
        <circle cx="8" cy="2" r="1.5" />
        <circle cx="2" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
    </g>
);

const PixelSpark = () => (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="inline-block mx-2 mt-5 -translate-y-1 md:-translate-y-2 text-white animate-pulse">
        <Cluster x={15} y={15} />
        <Cluster x={15} y={1} />
        <Cluster x={15} y={29} />
        <Cluster x={1} y={15} />
        <Cluster x={29} y={15} />
    </svg>
);

export default function MysteryBoxSection() {
    return (
        <section className="relative w-full min-h-[70vh] bg-[#000] overflow-hidden flex flex-col items-center justify-center pt-24 mt-20 text-white font-sans pb-24">
            {/* Wavy Curved Background */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-50">
                <svg width="100%" height="100%" viewBox="0 0 1440 800" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="absolute bottom-0 w-full h-[150%]">
                    <path d="M0 300C240 150 480 450 720 300C960 150 1200 450 1440 300V800H0V300Z" fill="url(#wave-grad-1)" />
                    <path d="M0 450C360 600 720 150 1080 300C1320 400 1440 350 1440 350V800H0V450Z" fill="url(#wave-grad-2)" />
                    <defs>
                        <linearGradient id="wave-grad-1" x1="720" y1="0" x2="720" y2="800" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.15" />
                            <stop offset="1" stopColor="white" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="wave-grad-2" x1="720" y1="0" x2="720" y2="800" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.08" />
                            <stop offset="1" stopColor="white" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center px-4 w-full max-w-5xl">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl md:text-3xl lg:text-3xl font-bold leading-[1.1] tracking-tight mb-6 flex flex-col items-center"
                >
                    <Image
                        src="/logo/wordmark.png"
                        alt="NOOK logo"
                        width={150}
                        height={60}
                        className="invert opacity-60 mb-4 object-contain grayscale"
                    />
                    <span className="flex items-center">Premium <PixelSpark /> Mystery Collection</span>
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-white text-lg md:text-md leading-relaxed font-medium mb-12 max-w-2xl"
                >
                    Experience a seamless blend of thrill and premium drops. High quality goods, delivered straight to you.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="flex flex-col items-center w-full"
                >
                    <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 w-full pt-8 border-t border-white/10 max-w-xl">
                        <div className="flex flex-col">
                            <span className="text-xs text-white font-medium mb-2 uppercase tracking-widest">Price</span>
                            <span className="text-3xl md:text-4xl font-medium tracking-tight">$500<span className="text-lg text-white font-normal">.00</span></span>
                        </div>

                        <div className="w-px h-16 bg-gradient-to-b from-transparent via-white/20 to-transparent hidden sm:block" />

                        <div className="flex flex-col">
                            <span className="text-xs text-white font-medium mb-2 uppercase tracking-widest">Est. Value</span>
                            <span className="text-3xl md:text-4xl font-medium text-transparent bg-clip-text bg-gradient-to-b from-white to-black">???</span>
                        </div>
                    </div>

                    <button className="mt-12 cursor-pointer bg-[#fff] hover:bg-[#fff]/80 text-black px-8 py-4 rounded-full text-base font-bold transition-colors flex items-center space-x-3 cursor-pointer group shadow-xl">
                        <span>Pre Order Now</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </motion.div>
            </div>
        </section>
    );
}
