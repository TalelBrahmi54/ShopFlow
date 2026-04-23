'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            fetchCurrentUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const res = await api.get('/api/users/me');
            setUser(res.data);
        } catch (err) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, motDePasse) => {
        const response = await api.post('/api/auth/login', { email, motDePasse });
        const { accessToken, refreshToken, role } = response.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('userRole', role);

        // Cookies pour le middleware Next.js (route guards)
        document.cookie = `accessToken=${accessToken}; path=/; max-age=900`;
        document.cookie = `userRole=${role}; path=/; max-age=604800`;

        const userRes = await api.get('/api/users/me');
        setUser(userRes.data);

        if (role === 'ADMIN') router.push('/admin');
        else if (role === 'SELLER') router.push('/seller');
        else router.push('/catalogue');

        return response.data;
    };

    const register = async (data) => {
        const response = await api.post('/api/auth/register', data);
        const { accessToken, refreshToken, role } = response.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('userRole', role);

        // Cookies pour le middleware Next.js (route guards)
        document.cookie = `accessToken=${accessToken}; path=/; max-age=900`;
        document.cookie = `userRole=${role}; path=/; max-age=604800`;

        const userRes = await api.get('/api/users/me');
        setUser(userRes.data);

        if (role === 'ADMIN') router.push('/admin');
        else if (role === 'SELLER') router.push('/seller');
        else router.push('/catalogue');

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        // Effacer les cookies du middleware
        document.cookie = 'accessToken=; path=/; max-age=0';
        document.cookie = 'userRole=; path=/; max-age=0';
        setUser(null);
        router.push('/auth/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        );
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}