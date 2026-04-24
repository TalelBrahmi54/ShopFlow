'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

const STEPS = ['Adresse', 'Récapitulatif', 'Confirmation'];

export default function NouvelleCommandePage() {
    const { user } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [panier, setPanier] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [orderResult, setOrderResult] = useState(null);
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [useSavedAddress, setUseSavedAddress] = useState(true);
    const [selectedAddressId, setSelectedAddressId] = useState('');

    const [adresse, setAdresse] = useState({
        prenom: user?.prenom || '',
        nom: user?.nom || '',
        rue: '',
        ville: '',
        codePostal: '',
        pays: 'France',
        telephone: '',
    });

    useEffect(() => {
        fetchPanier();
        fetchSavedAddresses();
    }, []);

    const fetchPanier = async () => {
        try {
            const res = await api.get('/api/cart');
            setPanier(res.data);
            if (!res.data || res.data.items.length === 0) {
                router.push('/panier');
            }
        } catch {
            toast.error('Impossible de charger le panier');
        } finally {
            setLoading(false);
        }
    };

    const fetchSavedAddresses = async () => {
        try {
            const res = await api.get('/api/users/me/addresses');
            setSavedAddresses(res.data);
            if (res.data.length > 0) {
                const principal = res.data.find(a => a.principal) || res.data[0];
                setSelectedAddressId(principal.id);
                setAdresseFromSaved(principal);
            } else {
                setUseSavedAddress(false);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const setAdresseFromSaved = (addr) => {
        setAdresse({
            prenom: addr.prenom || user?.prenom || '',
            nom: addr.nom || user?.nom || '',
            rue: addr.rue,
            ville: addr.ville,
            codePostal: addr.codePostal,
            pays: addr.pays,
            telephone: addr.telephone || '',
        });
    };

    const handleAddressSelect = (id) => {
        setSelectedAddressId(id);
        const addr = savedAddresses.find(a => a.id === parseInt(id));
        if (addr) setAdresseFromSaved(addr);
    };

    const handleAdresseChange = (e) => {
        setAdresse({ ...adresse, [e.target.name]: e.target.value });
    };

    const isAdresseValid = () =>
        adresse.prenom && adresse.nom && adresse.rue && adresse.ville && adresse.codePostal && adresse.telephone;

   const handleSubmitOrder = async () => {
    setSubmitting(true);

    try {
        let addressId = selectedAddressId ? Number(selectedAddressId) : null;

        if (!useSavedAddress) {
            const addressRes = await api.post('/api/users/me/addresses', {
                ...adresse,
                principal: savedAddresses.length === 0,
            });

            addressId = addressRes.data.id;
        }

        if (!addressId) {
            toast.error('Adresse de livraison obligatoire');
            return;
        }

        const res = await api.post('/api/orders', {
            addressId,
            couponCode: panier?.couponCode || null,
        });

        console.log('ORDER RESPONSE:', res.data);
        setOrderResult(res.data);
        setStep(2);
        toast.success('Commande passée avec succès !');
    } catch (err) {
        console.error('ORDER ERROR:', err.response?.status, err.response?.data);
        toast.error(err.response?.data?.message || 'Erreur lors de la commande');
    } finally {
        setSubmitting(false);
    }
};
    if (loading) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-10">
                {/* Steps Header */}
                <div className="flex items-center justify-center gap-4 mb-10">
                    {STEPS.map((s, i) => (
                        <div key={s} className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all ${
                                i <= step ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-gray-200 text-gray-400'
                            }`}>
                                {i < step ? '✓' : i + 1}
                            </div>
                            <span className={`hidden sm:inline font-semibold ${i <= step ? 'text-blue-600' : 'text-gray-400'}`}>{s}</span>
                            {i < STEPS.length - 1 && <div className={`h-0.5 w-12 ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />}
                        </div>
                    ))}
                </div>

                {/* STEP 0 — Adresse */}
                {step === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800">📦 Adresse de livraison</h2>
                            {savedAddresses.length > 0 && (
                                <button 
                                    onClick={() => {
                                        setUseSavedAddress(!useSavedAddress);
                                        if (!useSavedAddress && savedAddresses.length > 0) {
                                            handleAddressSelect(savedAddresses[0].id);
                                        }
                                    }}
                                    className="text-blue-600 text-sm font-bold hover:underline"
                                >
                                    {useSavedAddress ? "Saisir une nouvelle adresse" : "Utiliser une adresse enregistrée"}
                                </button>
                            )}
                        </div>

                        {useSavedAddress && savedAddresses.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {savedAddresses.map(addr => (
                                    <div 
                                        key={addr.id}
                                        onClick={() => handleAddressSelect(addr.id)}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                            selectedAddressId === addr.id 
                                            ? 'border-blue-600 bg-blue-50 shadow-md' 
                                            : 'border-gray-100 hover:border-blue-200 bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-bold text-gray-800">{addr.prenom} {addr.nom}</p>
                                            {addr.principal && <span className="bg-blue-600 text-white text-[8px] px-2 py-0.5 rounded-full">PAR DÉFAUT</span>}
                                        </div>
                                        <p className="text-sm text-gray-600">{addr.rue}</p>
                                        <p className="text-sm text-gray-600">{addr.codePostal} {addr.ville}</p>
                                        <p className="text-sm text-gray-500 mt-2">📞 {addr.telephone}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-2">
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Prénom</label>
                                    <input name="prenom" value={adresse.prenom} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Nom</label>
                                    <input name="nom" value={adresse.nom} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Rue / Adresse</label>
                                    <input name="rue" value={adresse.rue} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Ville</label>
                                    <input name="ville" value={adresse.ville} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Code postal</label>
                                    <input name="codePostal" value={adresse.codePostal} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Pays</label>
                                    <input name="pays" value={adresse.pays} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Téléphone</label>
                                    <input name="telephone" value={adresse.telephone} onChange={handleAdresseChange} className="w-full px-4 py-2 border rounded-xl" placeholder="+216 ..." />
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => setStep(1)}
                            disabled={!isAdresseValid()}
                            className="mt-10 w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition shadow-lg shadow-blue-100"
                        >
                            Passer au récapitulatif →
                        </button>
                    </div>
                )}

                {/* STEP 1 — Récapitulatif */}
                {step === 1 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">🛒 Récapitulatif</h2>

                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8">
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Adresse de livraison</p>
                            <p className="font-bold text-gray-800">{adresse.prenom} {adresse.nom}</p>
                            <p className="text-gray-600">{adresse.rue}, {adresse.codePostal} {adresse.ville}, {adresse.pays}</p>
                            <p className="text-gray-500 mt-2">📞 {adresse.telephone}</p>
                        </div>

                        <div className="space-y-4 mb-8">
                            {panier?.items?.map((item) => (
                                <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                                    <div className="flex gap-4 items-center">
                                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                                            {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{item.productNom}</p>
                                            <p className="text-xs text-gray-400">Qté: {item.quantite}</p>
                                        </div>
                                    </div>
                                    <p className="font-bold text-blue-600">{item.sousTotal.toFixed(2)} DT</p>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-between items-center py-6 border-t-2 border-dashed border-gray-100">
                            <span className="text-xl font-bold text-gray-800">Total à payer</span>
                            <span className="text-3xl font-black text-blue-600">{panier?.totalTTC.toFixed(2)} DT</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-6">
                            <button
                                onClick={() => setStep(0)}
                                className="py-4 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition"
                            >
                                ← Retour
                            </button>
                            <button
                                onClick={handleSubmitOrder}
                                disabled={submitting}
                                className="py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100"
                            >
                                {submitting ? 'Traitement...' : 'Confirmer la commande'}
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2 — Confirmation */}
                {step === 2 && orderResult && (
                    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-12 text-center">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-4xl mb-6">✓</div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Merci pour votre commande !</h2>
                        <p className="text-gray-500 mb-8">Votre commande a été enregistrée avec succès.</p>
                        
                        <div className="bg-gray-50 p-6 rounded-2xl inline-block mb-10">
                            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Référence</p>
                            <p className="text-2xl font-black text-blue-600">{orderResult.numeroCommande}</p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => router.push('/commandes')}
                                className="px-8 py-4 bg-gray-800 text-white rounded-xl font-bold hover:bg-black transition"
                            >
                                Suivre ma commande
                            </button>
                            <button
                                onClick={() => router.push('/catalogue')}
                                className="px-8 py-4 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition"
                            >
                                Continuer mes achats
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
