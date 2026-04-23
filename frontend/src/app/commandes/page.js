'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
    PENDING:    { label: 'En attente',   color: '#f59e0b', bg: '#fef3c7', icon: '⏳' },
    CONFIRMED:  { label: 'Confirmée',    color: '#3b82f6', bg: '#dbeafe', icon: '✅' },
    SHIPPED:    { label: 'Expédiée',     color: '#8b5cf6', bg: '#ede9fe', icon: '🚚' },
    DELIVERED:  { label: 'Livrée',       color: '#10b981', bg: '#d1fae5', icon: '📦' },
    CANCELLED:  { label: 'Annulée',      color: '#ef4444', bg: '#fee2e2', icon: '❌' },
};

export default function CommandesPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        fetchCommandes();
    }, []);

    const fetchCommandes = async () => {
        try {
            const res = await api.get('/api/orders/my');
            // Comme le backend renvoie une Page, on récupère .content
            setCommandes(res.data.content || []);
        } catch {
            toast.error('Impossible de charger vos commandes');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (orderId) => {
        if (!confirm('Annuler cette commande ?')) return;
        try {
            await api.put(`/api/orders/${orderId}/cancel`);
            toast.success('Commande annulée');
            fetchCommandes();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur annulation');
        }
    };

    const StatusBadge = ({ status }) => {
        const cfg = STATUS_CONFIG[status] || { label: status, color: '#64748b', bg: '#f1f5f9', icon: '•' };
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                style={{ color: cfg.color, background: cfg.bg }}>
                {cfg.icon} {cfg.label}
            </span>
        );
    };

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-10">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Mes commandes</h1>
                        <p className="mt-1" style={{ color: 'var(--text-muted)' }}>Suivez l'état de vos achats</p>
                    </div>
                    <button
                        onClick={() => router.push('/catalogue')}
                        className="px-5 py-2.5 rounded-xl font-semibold text-white text-sm"
                        style={{ background: 'var(--primary)' }}
                    >
                        + Nouvel achat
                    </button>
                </div>

                {loading && (
                    <div className="flex justify-center py-20">
                        <div className="spinner" />
                    </div>
                )}

                {!loading && commandes.length === 0 && (
                    <div className="card p-16 text-center">
                        <div className="text-5xl mb-4">🛍️</div>
                        <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>Aucune commande</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Vous n'avez pas encore passé de commande.</p>
                        <button
                            onClick={() => router.push('/catalogue')}
                            className="mt-6 px-8 py-3 rounded-xl font-semibold text-white"
                            style={{ background: 'var(--primary)' }}
                        >
                            Découvrir le catalogue
                        </button>
                    </div>
                )}

                <div className="space-y-4">
                    {commandes.map((cmd) => (
                        <div key={cmd.id} className="card overflow-hidden">
                            {/* Header commande */}
                            <div
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 cursor-pointer hover:bg-opacity-50 transition-colors"
                                style={{ borderBottom: expandedId === cmd.id ? '1px solid var(--border)' : 'none' }}
                                onClick={() => setExpandedId(expandedId === cmd.id ? null : cmd.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
                                        style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                                        📋
                                    </div>
                                    <div>
                                        <p className="font-bold" style={{ color: 'var(--text)' }}>
                                            {cmd.numeroCommande || `CMD-${cmd.id}`}
                                        </p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                            {new Date(cmd.dateCommande || cmd.createdAt).toLocaleDateString('fr-FR', {
                                                day: 'numeric', month: 'long', year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-xl font-bold" style={{ color: 'var(--primary)' }}>
                                        {cmd.totalTTC?.toFixed(2)} €
                                    </span>
                                    <StatusBadge status={cmd.statut} />
                                    {cmd.statut === 'PENDING' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleCancel(cmd.id); }}
                                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all hover:bg-red-50"
                                            style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                        >
                                            Annuler
                                        </button>
                                    )}
                                    <span style={{ color: 'var(--text-muted)' }}>{expandedId === cmd.id ? '▲' : '▼'}</span>
                                </div>
                            </div>

                            {/* Détail commande expandé */}
                            {expandedId === cmd.id && (
                                <div className="p-5">
                                    {/* Timeline statut */}
                                    <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
                                        {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].map((s, i, arr) => {
                                            const statuses = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
                                            const currentIdx = statuses.indexOf(cmd.statut);
                                            const stepIdx = statuses.indexOf(s);
                                            const done = cmd.statut === 'CANCELLED' ? false : stepIdx <= currentIdx;
                                            const cfg = STATUS_CONFIG[s];
                                            return (
                                                <div key={s} className="flex items-center gap-1">
                                                    <div className="flex flex-col items-center gap-1 min-w-[80px]">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all`}
                                                            style={{ background: done ? cfg.color : 'var(--border)', color: '#fff' }}>
                                                            {cfg.icon}
                                                        </div>
                                                        <span className="text-xs text-center" style={{ color: done ? cfg.color : 'var(--text-muted)' }}>
                                                            {cfg.label}
                                                        </span>
                                                    </div>
                                                    {i < arr.length - 1 && (
                                                        <div className="h-0.5 w-8 flex-shrink-0 mt-[-16px]"
                                                            style={{ background: stepIdx < currentIdx && cmd.statut !== 'CANCELLED' ? '#10b981' : 'var(--border)' }} />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Adresse */}
                                    {cmd.adresseLivraison && (
                                        <div className="mb-4 p-3 rounded-xl" style={{ background: 'var(--bg)' }}>
                                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>📍 Adresse de livraison</p>
                                            <p className="text-sm" style={{ color: 'var(--text)' }}>{cmd.adresseLivraison}</p>
                                        </div>
                                    )}

                                    {/* Articles */}
                                    {cmd.items?.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                                            <div>
                                                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{item.productNom}</p>
                                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Qté : {item.quantite}</p>
                                            </div>
                                            <p className="font-semibold" style={{ color: 'var(--primary)' }}>
                                                {(item.prixUnitaire * item.quantite).toFixed(2)} €
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                .card { background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; box-shadow: 0 4px 24px rgba(0,0,0,0.06); }
                :root { --bg: #f8fafc; --surface: #fff; --border: #e2e8f0; --text: #1e293b; --text-muted: #64748b; --primary: #3b82f6; --primary-light: #dbeafe; }
                @media (prefers-color-scheme: dark) {
                    :root { --bg: #0f172a; --surface: #1e293b; --border: #334155; --text: #f1f5f9; --text-muted: #94a3b8; --primary: #60a5fa; --primary-light: #1e3a5f; }
                }
                .spinner { width: 40px; height: 40px; border: 4px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
