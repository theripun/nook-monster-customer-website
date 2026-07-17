import Image from "next/image";
import { ArrowRight, ArrowUpLeft, ArrowDownRight, ShieldCheck, Gift } from "lucide-react";

export default function Hero() {
    return (
        <section className="w-full bg-white pt-10 pb-20 px-4 md:px-10">
            <div className="max-w-7xl mx-auto">
                {/* Top text section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                    <h1 className="text-5xl mt-20 md:text-[80px] font-medium tracking-tight text-[#111] leading-[1.05] max-w-[800px]">
                        The internet's weirdest finds
                    </h1>
                    <button className="hidden cursor-pointer md:flex items-center space-x-2 rounded-full border border-gray-300 px-6 py-3 hover:bg-gray-50 transition-colors mt-6 md:mt-0 mb-2">
                        <span className="text-[13px] font-bold text-[#111]">Shop Now</span>
                        <ArrowRight className="w-4 h-4 text-[#111]" />
                    </button>
                </div>

                {/* Bottom panels section (Desktop) */}
                <div className="relative w-full h-[550px] mt-12 hidden lg:block">

                    {/* Left Image Panel */}
                    <div
                        className="absolute top-0 left-0 bottom-0 w-[68%] overflow-hidden rounded-l-[40px]"
                        style={{ clipPath: "polygon(0 0, 100% 0, 90% 100%, 0 100%)" }}
                    >
                        <Image
                            src="https://images.unsplash.com/photo-1781684574810-706484f2c49a?q=80&w=2832&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                            alt="Elegant living room"
                            fill
                            className="object-cover"
                        />
                        {/* Glassmorphism Text Overlay */}
                        <div className="absolute bottom-10 left-10 max-w-sm bg-transparent backdrop-blur-sm p-6 rounded-3xl">
                            <p className="text-white text-lg font-medium leading-relaxed">
                                The products from <span className="text-white text-lg font-bold">NOOK MONSTER</span> always come with a twist.
                            </p>
                        </div>
                    </div>

                    {/* Right Green Card */}
                    <div
                        className="absolute top-0 right-0 bottom-0 w-[35%] bg-[#000] rounded-r-[40px] p-10 flex flex-col justify-between"
                        style={{ clipPath: "polygon(19.4% 0, 100% 0, 100% 100%, 0 100%)" }}
                    >
                        {/* Top Text Info */}
                        <div className="flex flex-col space-y-8 pl-[20%] pt-4">
                            <div className="flex space-x-4">
                                <span className="text-[11px] font-semibold text-white/80 mt-1 shrink-0">Weird finds,<br />trusted buys:</span>
                                <p className="text-[12px] font-bold text-white leading-[1.6] tracking-wide text-gray-200">
                                    built with long-standing values of quality, reliability, and customer payments protection.
                                </p>
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        <div className="flex flex-col space-y-6 pb-2 pl-[5%]">

                            <div className="flex space-x-4">
                                <div className="w-[72px] h-[72px] bg-[#000] rounded-[18px] border border-white/10 shrink-0 flex items-center justify-center p-2">
                                    <div className="text-center flex flex-col items-center">
                                        <Gift className="w-6 h-6 text-white mb-1" />
                                        <span className="text-white text-[8px] font-bold leading-tight uppercase">The<br />NOOK Box</span>
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium text-white leading-relaxed pr-4">
                                        Get a mystery box delivered to your doorstep - packed with surprises worth up to $500 + GST, if applicable.
                                    </p>
                                </div>
                            </div>

                            {/* Price and Add to Cart */}
                            <div className="flex flex-col items-end w-full space-y-4">
                                <p className="text-white">
                                    <span className="text-[32px] font-bold">$500.00</span>
                                    <span className="text-[13px] font-medium text-gray-300"> /per box</span>
                                </p>
                                <div className="flex items-center space-x-3">
                                    <button className="bg-white text-black px-6 py-3 rounded-[24px] text-xs font-bold hover:bg-gray-200 transition-colors">
                                        Buy Now
                                    </button>
                                    <button className="border border-white text-white px-6 py-3 rounded-[24px] text-xs font-bold hover:bg-white/10 transition-colors">
                                        More Info
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>

                </div>

                {/* Mobile View Placeholder (Stack them normally on small screens) */}
                <div className="flex flex-col lg:hidden mt-8 space-y-6">
                    {/* Left Image Panel Mobile */}
                    <div className="relative w-full h-[400px] rounded-[30px] overflow-hidden">
                        <Image
                            src="https://images.unsplash.com/photo-1781684574810-706484f2c49a?q=80&w=2832&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                            alt="Elegant living room"
                            fill
                            className="object-cover"
                        />
                        <div className="absolute bottom-4 left-4 right-4 bg-transparent backdrop-blur-sm border border-white/30 p-5 rounded-2xl">
                            <p className="text-white text-base font-medium leading-relaxed shadow-sm">
                                The designs of RACHEL CLAIRE always come with a twist.
                            </p>
                        </div>
                    </div>

                    {/* Right Black Card Mobile */}
                    <div className="w-full bg-[#000] rounded-[30px] p-6 flex flex-col space-y-8">
                        <div className="flex flex-col space-y-6">
                            <div className="flex space-x-4">
                                <span className="text-[11px] font-semibold text-white shrink-0 mt-1">Legacy:</span>
                                <p className="text-[13px] font-bold text-white leading-[1.6] uppercase tracking-wide text-gray-200">
                                    ESTABLISHED IN 1972<br />FULLY CERTIFIED<br />100% PAYMENT PROTECTION
                                </p>
                            </div>

                        </div>

                        <div className="flex flex-col space-y-6 pt-4 border-t border-gray-800">
                            <div className="flex space-x-4">
                                <div className="w-[72px] h-[72px] bg-[#111] rounded-[18px] border border-gray-800 shrink-0 flex items-center justify-center p-2">
                                    <div className="text-center flex flex-col items-center">
                                        <ShieldCheck className="w-6 h-6 text-white mb-1" />
                                        <span className="text-white text-[8px] font-bold leading-tight uppercase">Buyer<br />Protected</span>
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-1">
                                    <span className="text-[11px] font-semibold text-white">Info:</span>
                                    <p className="text-sm font-medium text-white leading-relaxed pr-4">
                                        Get a mystery box delivered to your doorstep — packed with surprises worth up to $500 + GST, if applicable.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col items-center w-full space-y-4">
                                <p className="text-white text-center">
                                    <span className="text-[28px] font-bold">$550.09</span>
                                    <span className="text-[13px] font-medium text-gray-300"> /full setup</span>
                                </p>
                                <div className="flex items-center space-x-3 w-full">
                                    <button className="bg-white text-black px-6 py-3 rounded-[24px] text-xs font-bold w-1/2 hover:bg-gray-200 transition-colors">
                                        Buy Now
                                    </button>
                                    <button className="border border-white text-white px-6 py-3 rounded-[24px] text-xs font-bold w-1/2 hover:bg-white/10 transition-colors">
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}
