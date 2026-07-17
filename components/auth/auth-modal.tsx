"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Loader2 } from "lucide-react";
import Image from "next/image";
import { requestOtp, verifyOtp, getMe, addAddress } from "@/lib/api/auth-api";
import { useAuth, extractUser } from "../providers/auth-provider";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
    const { login, showSuccess } = useAuth();
    const [step, setStep] = useState<'phone' | 'otp' | 'address'>('phone');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [verificationId, setVerificationId] = useState('');
    const [addressForm, setAddressForm] = useState({
        full_name: '', address_line_1: '', address_line_2: '', landmark: '', city: '', district: '', state: '', postal_code: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const resetState = () => {
        setStep('phone'); setPhoneNumber(''); setOtp(['', '', '', '', '', '']); setVerificationId('');
        setAddressForm({ full_name: '', address_line_1: '', address_line_2: '', landmark: '', city: '', district: '', state: '', postal_code: '' });
        setError('');
    };

    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    const handleRequestOtp = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (phoneNumber.length !== 10) {
            setError("Please enter a valid 10-digit number");
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            const res = await requestOtp(phoneNumber, '+91');
            if (res && (res.success || res.data?.verification_id || res.verification_id)) {
                const vid = res.data?.verification_id || res.verification_id;
                setVerificationId(vid);
                setStep('otp');
                // Focus first OTP input
                setTimeout(() => otpRefs.current[0]?.focus(), 100);
            } else {
                setError(res?.message || "Failed to send OTP");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (otpString: string) => {
        if (otpString.length !== 6) return;

        setIsLoading(true);
        setError('');
        try {
            const res = await verifyOtp(verificationId, otpString);
            if (res && (res.success || (!res.error && res.success !== false))) {
                const meRes = await getMe();
                if (meRes?.success && meRes?.data?.default_address) {
                    login(extractUser(meRes.data));
                    onClose();
                    setTimeout(() => resetState(), 300);
                } else {
                    setStep('address');
                }
            } else {
                setError(res?.message || "Invalid OTP");
                setOtp(['', '', '', '', '', '']);
                otpRefs.current[0]?.focus();
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!addressForm.full_name || !addressForm.address_line_1 || !addressForm.city || !addressForm.state || !addressForm.postal_code || !addressForm.district) {
            setError("Please fill all required fields");
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            const res = await addAddress({
                ...addressForm,
                phone_number: '+91' + phoneNumber,
            });
            if (res && res.success) {
                const meRes = await getMe();
                if (meRes?.success && meRes?.data) {
                    login(extractUser(meRes.data));
                    showSuccess("Address saved");
                    onClose();
                    setTimeout(() => resetState(), 300);
                }
            } else {
                setError(res?.message || "Failed to add address");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        const newValue = value.replace(/\D/g, '');
        if (newValue.length > 1) {
            // Handle paste
            const chars = newValue.split('').slice(0, 6);
            const newOtp = [...otp];
            chars.forEach((char, i) => {
                if (index + i < 6) newOtp[index + i] = char;
            });
            setOtp(newOtp);
            const nextFocus = Math.min(index + chars.length, 5);
            otpRefs.current[nextFocus]?.focus();

            const otpString = newOtp.join('');
            if (otpString.length === 6) handleVerifyOtp(otpString);
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = newValue;
        setOtp(newOtp);

        if (newValue !== '' && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

        const otpString = newOtp.join('');
        if (otpString.length === 6) {
            handleVerifyOtp(otpString);
        }
    };

    const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-black/20 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className={`relative w-full ${step === 'address' ? 'max-w-[650px]' : 'max-w-[400px]'} bg-white rounded-[24px] p-8 md:p-10 shadow-2xl overflow-hidden border-[3px] border-black/5`}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-100/80 transition-colors text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center mt-2">
                            <Image
                                src="/logo/wordmark.png"
                                alt="Logo"
                                width={80}
                                height={24}
                                className="h-5 w-auto object-contain mb-8"
                            />

                            {step !== 'address' && (
                                <>
                                    <h2 className="text-[22px] font-semibold text-[#1d1d1f] mb-2 tracking-tight">
                                        {step === 'phone' ? 'Sign in or create account' : 'Verify your number'}
                                    </h2>
                                    <p className="text-[#86868b] text-[14px] mb-8 text-center px-4">
                                        {step === 'phone'
                                            ? 'Enter your mobile number to get started.'
                                            : `Enter the code sent to +91 ${phoneNumber}`
                                        }
                                    </p>
                                </>
                            )}

                            <div className="w-full">
                                {step === 'phone' ? (
                                    <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
                                        <div className="relative flex items-center bg-white rounded-xl overflow-hidden focus-within:border-black transition-all border-[3px] border-black/5">
                                            <div className="pl-4 pr-3 py-3 text-black font-semibold border-r-[3px] border-black/5">
                                                +91
                                            </div>
                                            <input
                                                type="tel"
                                                maxLength={10}
                                                value={phoneNumber}
                                                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                                                className="w-full px-3 py-3 bg-transparent outline-none text-[16px] font-semibold text-black placeholder-gray-400"
                                                placeholder="Mobile number"
                                                autoFocus
                                            />
                                        </div>

                                        {error && <p className="text-[#ff3b30] text-[13px] px-1">{error}</p>}

                                        <button
                                            type="submit"
                                            disabled={phoneNumber.length !== 10 || isLoading}
                                            className={`mt-2 flex items-center justify-center w-full py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 ${phoneNumber.length === 10 && !isLoading
                                                ? 'bg-[#1d1d1f] text-white hover:bg-[#000000]'
                                                : 'bg-[#e5e5e5] text-[#86868b] cursor-not-allowed'
                                                }`}
                                        >
                                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
                                        </button>
                                    </form>
                                ) : step === 'address' ? (
                                    <form onSubmit={handleAddAddress} className="flex flex-col gap-4">
                                        <div className="text-center mb-4">
                                            <h3 className="text-xl font-semibold text-[#1d1d1f]">Delivery Details</h3>
                                            <p className="text-[13px] text-[#86868b] mt-1">Just one last step before we start</p>
                                        </div>
                                        <div className="grid grid-cols-6 gap-3">
                                            <input type="text" placeholder="Full Name" required value={addressForm.full_name} onChange={e => setAddressForm({ ...addressForm, full_name: e.target.value })} className="col-span-6 md:col-span-3 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />
                                            <input type="text" placeholder="Pincode" required value={addressForm.postal_code} onChange={e => setAddressForm({ ...addressForm, postal_code: e.target.value.replace(/\D/g, '') })} className="col-span-6 md:col-span-3 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />

                                            <input type="text" placeholder="Address Line 1" required value={addressForm.address_line_1} onChange={e => setAddressForm({ ...addressForm, address_line_1: e.target.value })} className="col-span-6 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />

                                            <input type="text" placeholder="Address Line 2 (Optional)" value={addressForm.address_line_2} onChange={e => setAddressForm({ ...addressForm, address_line_2: e.target.value })} className="col-span-6 md:col-span-3 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />
                                            <input type="text" placeholder="Landmark (Optional)" value={addressForm.landmark} onChange={e => setAddressForm({ ...addressForm, landmark: e.target.value })} className="col-span-6 md:col-span-3 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />

                                            <input type="text" placeholder="City" required value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} className="col-span-6 md:col-span-2 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />
                                            <input type="text" placeholder="District" required value={addressForm.district} onChange={e => setAddressForm({ ...addressForm, district: e.target.value })} className="col-span-6 md:col-span-2 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />
                                            <input type="text" placeholder="State" required value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: e.target.value })} className="col-span-6 md:col-span-2 px-3 py-3 bg-white border-[3px] border-black/5 focus:border-black rounded-xl outline-none font-semibold text-black placeholder-gray-400 transition-all text-[14px]" />
                                        </div>
                                        {error && <p className="text-[#ff3b30] text-[13px] px-1">{error}</p>}
                                        <button type="submit" disabled={isLoading} className="mt-2 flex items-center justify-center w-full py-3.5 rounded-xl font-medium text-[15px] transition-all duration-300 bg-[#1d1d1f] text-white hover:bg-[#000000] disabled:opacity-70 disabled:cursor-not-allowed">
                                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Address'}
                                        </button>
                                    </form>
                                ) : (
                                    <div className="flex flex-col gap-6">
                                        <div className="flex justify-between gap-2 px-2">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    ref={(el) => {
                                                        otpRefs.current[index] = el;
                                                    }}
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                    className="w-12 h-14 bg-white rounded-xl text-center text-xl font-bold text-black focus:outline-none border-[3px] border-black/5 focus:border-black transition-all"
                                                />
                                            ))}
                                        </div>

                                        {error && <p className="text-[#ff3b30] text-[13px] text-center">{error}</p>}
                                        {isLoading && <div className="flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-[#1d1d1f]" /></div>}

                                        <button
                                            onClick={resetState}
                                            className="text-[13px] text-[#0066cc] hover:underline text-center mt-2"
                                        >
                                            Change mobile number
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 text-[12px] text-[#86868b] text-center max-w-[280px]">
                                By continuing, you agree to Nook's <br />
                                <a href="#" className="text-[#1d1d1f] hover:underline">Terms of Service</a> and <a href="#" className="text-[#1d1d1f] hover:underline">Privacy Policy</a>.
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
