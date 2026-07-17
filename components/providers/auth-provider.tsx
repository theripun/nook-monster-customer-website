"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe, logout as logoutApi } from '@/lib/api/auth-api';

interface User {
    id: string;
    full_name: string;
    phone_number: string;
    avatar_url: string;
}

import AuthModal from '../auth/auth-modal';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (userData: User) => void;
    logout: () => void;
    successMessage: string | null;
    showSuccess: (msg: string) => void;
    isAuthModalOpen: boolean;
    openAuthModal: () => void;
    closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: () => { },
    logout: () => { },
    successMessage: null,
    showSuccess: () => { },
    isAuthModalOpen: false,
    openAuthModal: () => { },
    closeAuthModal: () => { },
});

export const useAuth = () => useContext(AuthContext);

export const extractUser = (data: any): User => {
    return {
        id: data.buyer.id,
        full_name: data.buyer.full_name || data.default_address?.full_name || 'Nook Member',
        phone_number: data.buyer.phone_number,
        avatar_url: data.buyer.avatar_url || 'https://cdn.pixabay.com/photo/2017/02/27/20/31/penguin-2104173_1280.jpg',
    };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await getMe();
                if (res?.success && res?.data?.buyer) {
                    setUser(extractUser(res.data));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, []);
    useEffect(() => {
        const handleAuthRequired = () => {
            setIsAuthModalOpen(true);
        };
        window.addEventListener('auth-required', handleAuthRequired);
        return () => window.removeEventListener('auth-required', handleAuthRequired);
    }, []);
    const login = (userData: User) => setUser(userData);

    const logout = async () => {
        try {
            await logoutApi();
        } catch (e) { }
        setUser(null);
    };

    const showSuccess = (msg: string) => {
        setSuccessMessage(msg);
        setTimeout(() => setSuccessMessage(null), 4000);
    };

    const openAuthModal = () => setIsAuthModalOpen(true);
    const closeAuthModal = () => setIsAuthModalOpen(false);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout, successMessage, showSuccess, isAuthModalOpen, openAuthModal, closeAuthModal }}>
            {children}
            <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
        </AuthContext.Provider>
    );
}
