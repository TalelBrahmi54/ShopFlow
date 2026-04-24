'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import toast from 'react-hot-toast';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const urlToken = searchParams.get('token') || '';
const [token, setToken] = useState(urlToken);
    
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

  

    if (newPassword !== confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return;
    }

    setLoading(true);
    try {
        await api.post('/api/auth/reset-password', { token, newPassword });
        toast.success('Mot de passe réinitialisé !');
        router.push('/auth/login');
    } catch (err) {
        toast.error(err.response?.data?.message || 'Erreur ou token expiré');
    } finally {
        setLoading(false);
    }
};

   

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
        Token de réinitialisation
    </label>
    <input
        type="text"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        required
        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        placeholder="Collez le token affiché dans la console backend"
    />
</div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-bold disabled:opacity-50"
            >
                {loading ? 'Réinitialisation...' : 'Changer le mot de passe'}
            </button>
        </form>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-blue-600">Nouveau mot de passe</h1>
                    <p className="text-gray-500 mt-2">Choisissez un mot de passe sécurisé.</p>
                </div>

                <Suspense fallback={<div>Chargement...</div>}>
                    <ResetPasswordForm />
                </Suspense>
            </div>
        </div>
    );
}
