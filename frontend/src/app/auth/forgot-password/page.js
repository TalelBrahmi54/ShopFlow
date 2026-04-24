'use client';

import { useState } from 'react';
import api from '@/services/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/api/auth/forgot-password', { email });
            setSent(true);
            toast.success('Email envoyé (consultez la console du backend)');
            router.push('/auth/reset-password');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-blue-600">Mot de passe oublié</h1>
                    <p className="text-gray-500 mt-2">
                        {sent 
                            ? "Un email a été envoyé (simulé)." 
                            : "Saisissez votre email pour recevoir un lien de réinitialisation."}
                    </p>
                </div>

                {!sent ? (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="votre@email.com"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-bold disabled:opacity-50"
                        >
                            {loading ? 'Envoi...' : 'Envoyer le lien'}
                        </button>
                    </form>
                ) : (
                    <div className="text-center">
                        <p className="text-sm text-gray-600 mb-6">
                            Vérifiez la console du backend pour voir le lien de réinitialisation généré.
                        </p>
                        <Link href="/auth/login" className="text-blue-600 font-bold hover:underline">
                            Retour à la connexion
                        </Link>
                    </div>
                )}

                {!sent && (
                    <div className="mt-6 text-center">
                        <Link href="/auth/login" className="text-sm text-gray-500 hover:text-blue-600">
                            ← Retour à la connexion
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
