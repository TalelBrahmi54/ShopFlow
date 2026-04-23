'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

const TABS = ['Statistiques', 'Utilisateurs', 'Catégories', 'Coupons'];

export default function AdminPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState(0);
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    // Forms
    const [catForm, setCatForm] = useState({ nom: '', description: '' });
    const [showCatForm, setShowCatForm] = useState(false);
    const [couponForm, setCouponForm] = useState({ code: '', type: 'PERCENT', valeur: '', actif: true });
    const [showCouponForm, setShowCouponForm] = useState(false);

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [s, u, c, cp] = await Promise.allSettled([
                api.get('/api/dashboard/admin'),
                api.get('/api/users'),
                api.get('/api/categories'),
                api.get('/api/coupons'),
            ]);
            if (s.status === 'fulfilled') setStats(s.value.data);
            if (u.status === 'fulfilled') setUsers(u.value.data?.content || u.value.data || []);
            if (c.status === 'fulfilled') setCategories(c.value.data || []);
            if (cp.status === 'fulfilled') setCoupons(cp.value.data || []);
        } finally { setLoading(false); }
    };

    const handleToggleUser = async (userId, currentState) => {
        try {
            await api.patch(`/api/users/${userId}/toggle`);
            toast.success(currentState ? 'Utilisateur désactivé' : 'Utilisateur activé');
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    };

    const handleSaveCategory = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/categories', catForm);
            toast.success('Catégorie créée !');
            setCatForm({ nom: '', description: '' });
            setShowCatForm(false);
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    };

    const handleDeleteCategory = async (id) => {
        if (!confirm('Supprimer cette catégorie ?')) return;
        try {
            await api.delete(`/api/categories/${id}`);
            toast.success('Catégorie supprimée');
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    };

    const handleSaveCoupon = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/coupons', { ...couponForm, valeur: parseFloat(couponForm.valeur) });
            toast.success('Coupon créé !');
            setCouponForm({ code: '', type: 'PERCENT', valeur: '', actif: true });
            setShowCouponForm(false);
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    };

    const handleToggleCoupon = async (couponId, currentState) => {
        try {
            await api.patch(`/api/coupons/${couponId}/toggle`);
            toast.success(currentState ? 'Coupon désactivé' : 'Coupon activé');
            fetchAll();
        } catch (err) { toast.error('Erreur'); }
    };

    const ROLE_COLORS = { ADMIN: '#8b5cf6', SELLER: '#3b82f6', CUSTOMER: '#10b981' };

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>🛡️ Administration</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Panneau de contrôle — {user?.prenom} {user?.nom}</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-8 p-2 rounded-2xl w-fit shadow-sm" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    {TABS.map((tab, i) => (
                        <button key={tab} onClick={() => setActiveTab(i)}
                            className="px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm"
                            style={{ 
                                background: activeTab === i ? '#3b82f6' : 'transparent', 
                                color: activeTab === i ? '#ffffff' : 'var(--text-muted)',
                                border: activeTab === i ? '1px solid #2563eb' : '1px solid transparent'
                            }}>
                            {tab}
                        </button>
                    ))}
                </div>

                {loading && <div className="flex justify-center py-20"><div className="spinner" /></div>}

                {/* TAB 0 — Statistiques */}
                {!loading && activeTab === 0 && (
                    <div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            {[
                                { icon: '💰', label: 'Revenus totaux', value: `${stats?.totalRevenue?.toFixed(2) || 0} €`, color: '#10b981' },
                                { icon: '👥', label: 'Utilisateurs', value: stats?.totalUtilisateurs || users.length, color: '#3b82f6' },
                                { icon: '📦', label: 'Commandes', value: stats?.totalCommandes || 0, color: '#f59e0b' },
                                { icon: '🏷️', label: 'Produits actifs', value: stats?.totalProduits || 0, color: '#8b5cf6' },
                            ].map(({ icon, label, value, color }) => (
                                <div key={label} className="card p-5 flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl" style={{ background: color + '20', color }}>
                                        {icon}
                                    </div>
                                    <div>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                                        <p className="text-xl font-bold" style={{ color: 'var(--text)' }}>{value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Répartition rôles */}
                        <div className="card p-6">
                            <h2 className="font-bold mb-5" style={{ color: 'var(--text)' }}>Répartition des utilisateurs</h2>
                            <div className="grid grid-cols-3 gap-4">
                                {['ADMIN', 'SELLER', 'CUSTOMER'].map(role => {
                                    const count = users.filter(u => u.role === role).length;
                                    const pct = users.length > 0 ? Math.round((count / users.length) * 100) : 0;
                                    return (
                                        <div key={role} className="text-center p-4 rounded-xl" style={{ background: 'var(--bg)' }}>
                                            <div className="text-3xl font-bold mb-1" style={{ color: ROLE_COLORS[role] }}>{count}</div>
                                            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{role}</div>
                                            <div className="mt-2 h-2 rounded-full" style={{ background: 'var(--border)' }}>
                                                <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: ROLE_COLORS[role] }} />
                                            </div>
                                            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{pct}%</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 1 — Utilisateurs */}
                {!loading && activeTab === 1 && (
                    <div className="card overflow-hidden">
                        <div className="p-5" style={{ borderBottom: '1px solid var(--border)' }}>
                            <h2 className="font-bold" style={{ color: 'var(--text)' }}>Utilisateurs ({users.length})</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr style={{ background: 'var(--bg)' }}>
                                        {['Nom', 'Email', 'Rôle', 'Statut', 'Inscription', 'Action'].map(h => (
                                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u, i) => (
                                        <tr key={u.id} style={{ borderTop: i > 0 ? '1px solid var(--border)' : 'none' }}
                                            className="hover:bg-opacity-50 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                                                        style={{ background: ROLE_COLORS[u.role] || '#64748b' }}>
                                                        {u.prenom?.[0]}{u.nom?.[0]}
                                                    </div>
                                                    <span className="font-medium text-sm" style={{ color: 'var(--text)' }}>{u.prenom} {u.nom}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                                            <td className="px-5 py-4">
                                                <span className="text-xs px-2.5 py-1 rounded-full font-semibold"
                                                    style={{ background: (ROLE_COLORS[u.role] || '#64748b') + '20', color: ROLE_COLORS[u.role] || '#64748b' }}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${u.actif ? 'text-green-600 bg-green-100' : 'text-red-500 bg-red-100'}`}>
                                                    {u.actif ? '● Actif' : '● Inactif'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                                                {u.dateCreation ? new Date(u.dateCreation).toLocaleDateString('fr-FR') : '—'}
                                            </td>
                                            <td className="px-5 py-4">
                                                {u.role !== 'ADMIN' && (
                                                    <button onClick={() => handleToggleUser(u.id, u.actif)}
                                                        className="text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all"
                                                        style={{ borderColor: u.actif ? '#ef4444' : '#10b981', color: u.actif ? '#ef4444' : '#10b981' }}>
                                                        {u.actif ? 'Désactiver' : 'Activer'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {users.length === 0 && <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>Aucun utilisateur</p>}
                        </div>
                    </div>
                )}

                {/* TAB 2 — Catégories */}
                {!loading && activeTab === 2 && (
                    <div>
                        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>Catégories ({categories.length})</h2>
                            <button onClick={() => setShowCatForm(!showCatForm)}
                                className="px-6 py-3 rounded-xl font-bold text-white text-sm shadow-lg hover:scale-105 transition-transform" 
                                style={{ background: '#3b82f6' }}>
                                + Nouvelle catégorie
                            </button>
                        </div>

                        {showCatForm && (
                            <div className="card p-6 mb-6">
                                <h3 className="font-bold mb-4" style={{ color: 'var(--text)' }}>Nouvelle catégorie</h3>
                                <form onSubmit={handleSaveCategory} className="flex gap-4 flex-wrap">
                                    <div className="flex-1 min-w-[180px]">
                                        <label className="label">Nom *</label>
                                        <input value={catForm.nom} onChange={e => setCatForm({...catForm, nom: e.target.value})}
                                            required placeholder="Ex: Informatique" className="input w-full" />
                                    </div>
                                    <div className="flex-1 min-w-[180px]">
                                        <label className="label">Description</label>
                                        <input value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})}
                                            placeholder="Description..." className="input w-full" />
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <button type="button" onClick={() => setShowCatForm(false)} className="px-4 py-2 rounded-xl border text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>Annuler</button>
                                        <button type="submit" className="px-4 py-2 rounded-xl text-white text-sm font-semibold" style={{ background: 'var(--primary)' }}>Créer</button>
                                    </div>
                                </form>
                            </div>
                        )}

                        <div className="grid gap-3">
                            {categories.map(cat => (
                                <div key={cat.id} className="card p-4 flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold" style={{ color: 'var(--text)' }}>{cat.nom}</p>
                                        {cat.description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{cat.description}</p>}
                                        {cat.parent && <p className="text-xs mt-0.5" style={{ color: 'var(--primary)' }}>↳ sous {cat.parent.nom}</p>}
                                    </div>
                                    <button onClick={() => handleDeleteCategory(cat.id)}
                                        className="text-xs px-3 py-1.5 rounded-lg border font-semibold"
                                        style={{ borderColor: '#ef4444', color: '#ef4444' }}>
                                        🗑 Supprimer
                                    </button>
                                </div>
                            ))}
                            {categories.length === 0 && <div className="card p-10 text-center"><p style={{ color: 'var(--text-muted)' }}>Aucune catégorie</p></div>}
                        </div>
                    </div>
                )}

                {/* TAB 3 — Coupons */}
                {!loading && activeTab === 3 && (
                    <div>
                        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>Coupons ({coupons.length})</h2>
                            <button onClick={() => setShowCouponForm(!showCouponForm)}
                                className="px-6 py-3 rounded-xl font-bold text-white text-sm shadow-lg hover:scale-105 transition-transform"
                                style={{ background: '#3b82f6' }}>
                                + Nouveau coupon
                            </button>
                        </div>

                        {showCouponForm && (
                            <div className="card p-6 mb-6">
                                <h3 className="font-bold mb-4" style={{ color: 'var(--text)' }}>Nouveau coupon</h3>
                                <form onSubmit={handleSaveCoupon} className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Code *</label>
                                        <input value={couponForm.code} onChange={e => setCouponForm({...couponForm, code: e.target.value.toUpperCase()})}
                                            required placeholder="PROMO20" className="input w-full" />
                                    </div>
                                    <div>
                                        <label className="label">Type</label>
                                        <select value={couponForm.type} onChange={e => setCouponForm({...couponForm, type: e.target.value})} className="input w-full">
                                            <option value="PERCENT">Pourcentage (%)</option>
                                            <option value="FIXED">Montant fixe (€)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Valeur *</label>
                                        <input type="number" step="0.01" value={couponForm.valeur} onChange={e => setCouponForm({...couponForm, valeur: e.target.value})}
                                            required placeholder={couponForm.type === 'PERCENT' ? '10 (%)' : '15 (€)'} className="input w-full" />
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <button type="button" onClick={() => setShowCouponForm(false)} className="flex-1 py-2 rounded-xl border text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>Annuler</button>
                                        <button type="submit" className="flex-1 py-2 rounded-xl text-white text-sm font-semibold" style={{ background: 'var(--primary)' }}>Créer</button>
                                    </div>
                                </form>
                            </div>
                        )}

                        <div className="grid gap-3">
                            {coupons.map(cp => (
                                <div key={cp.id} className="card p-4 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="px-3 py-1.5 rounded-lg font-mono font-bold text-sm" style={{ background: 'var(--primary)20', color: 'var(--primary)' }}>
                                            {cp.code}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>
                                                {cp.type === 'PERCENT' ? `${cp.valeur}% de réduction` : `-${cp.valeur} €`}
                                            </p>
                                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Utilisé {cp.usagesActuels || 0} fois</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${cp.actif ? 'text-green-600 bg-green-100' : 'text-gray-400 bg-gray-100'}`}>
                                            {cp.actif ? 'Actif' : 'Inactif'}
                                        </span>
                                        <button onClick={() => handleToggleCoupon(cp.id, cp.actif)}
                                            className="text-xs px-3 py-1.5 rounded-lg border font-semibold"
                                            style={{ borderColor: cp.actif ? '#ef4444' : '#10b981', color: cp.actif ? '#ef4444' : '#10b981' }}>
                                            {cp.actif ? 'Désactiver' : 'Activer'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {coupons.length === 0 && <div className="card p-10 text-center"><p style={{ color: 'var(--text-muted)' }}>Aucun coupon</p></div>}
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
                .card { background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; box-shadow: 0 4px 24px rgba(0,0,0,0.06); }
                .input { background: var(--bg); border: 1px solid var(--border); color: var(--text); border-radius: 0.75rem; padding: 0.5rem 0.875rem; font-size: 0.875rem; outline: none; }
                .input:focus { border-color: var(--primary); }
                .label { display: block; font-size: 0.75rem; font-weight: 500; margin-bottom: 0.25rem; color: var(--text-muted); }
                :root { --bg: #f8fafc; --surface: #fff; --border: #e2e8f0; --text: #1e293b; --text-muted: #64748b; --primary: #3b82f6; }
                @media (prefers-color-scheme: dark) { :root { --bg: #0f172a; --surface: #1e293b; --border: #334155; --text: #f1f5f9; --text-muted: #94a3b8; --primary: #60a5fa; } }
                .spinner { width: 40px; height: 40px; border: 4px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
