'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import { Trash2, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function PanierPage() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [couponCode, setCouponCode] = useState('');
    const [ordering, setOrdering] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const res = await api.get('/api/cart');
            setCart(res.data);
        } catch (err) {
            toast.error('Erreur chargement panier');
        } finally {
            setLoading(false);
        }
    };

    const updateQuantite = async (itemId, quantite) => {
        try {
            const res = await api.put(`/api/cart/items/${itemId}`, null, {
                params: { quantite },
            });
            setCart(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur');
        }
    };

    const removeItem = async (itemId) => {
        try {
            const res = await api.delete(`/api/cart/items/${itemId}`);
            setCart(res.data);
            toast.success('Article retiré');
        } catch (err) {
            toast.error('Erreur');
        }
    };

    const applyCoupon = async () => {
        try {
            const res = await api.post('/api/cart/coupon', { code: couponCode });
            setCart(res.data);
            toast.success('Coupon appliqué !');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Coupon invalide');
        }
    };

    const removeCoupon = async () => {
        try {
            const res = await api.delete('/api/cart/coupon');
            setCart(res.data);
            setCouponCode('');
            toast.success('Coupon retiré');
        } catch (err) {
            toast.error('Erreur');
        }
    };

    const passerCommande = async () => {
        router.push('/commande/nouvelle');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
                    <div className="h-64 bg-gray-200 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">
                    Mon Panier
                </h1>

                {!cart || cart.items.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow">
                        <ShoppingBag size={60} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-xl">Votre panier est vide</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Articles */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.items.map((item) => (
                                <div key={item.id}
                                     className="bg-white rounded-xl shadow p-4 flex gap-4">
                                    <div className="bg-gray-100 rounded-lg w-20 h-20 flex items-center justify-center flex-shrink-0">
                                        {item.productImage ? (
                                            <img src={item.productImage} alt={item.productNom}
                                                 className="w-full h-full object-cover rounded-lg" />
                                        ) : (
                                            <span className="text-gray-400 text-xs">Pas d'image</span>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800">
                                            {item.productNom}
                                        </h3>
                                        {item.variantInfo && (
                                            <p className="text-sm text-gray-500">{item.variantInfo}</p>
                                        )}
                                        <p className="text-blue-600 font-bold">
                                            {item.prixUnitaire} DT
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className="flex items-center border rounded-lg">
                                                <button
                                                    onClick={() => updateQuantite(item.id, item.quantite - 1)}
                                                    disabled={item.quantite <= 1}
                                                    className="px-2 py-1 hover:bg-gray-100 disabled:opacity-50"
                                                >-</button>
                                                <span className="px-3 py-1">{item.quantite}</span>
                                                <button
                                                    onClick={() => updateQuantite(item.id, item.quantite + 1)}
                                                    disabled={item.quantite >= item.stockDisponible}
                                                    className="px-2 py-1 hover:bg-gray-100 disabled:opacity-50"
                                                >+</button>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="text-red-500 hover:text-red-700 ml-2"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-bold text-gray-800">
                                            {item.sousTotal.toFixed(2)} DT
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Résumé */}
                        <div className="bg-white rounded-xl shadow p-6 h-fit space-y-4">
                            <h2 className="text-xl font-bold text-gray-800">Résumé</h2>

                            <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex justify-between">
                                    <span>Sous-total</span>
                                    <span>{cart.sousTotal?.toFixed(2)} DT</span>
                                </div>
                                {cart.remise > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Remise</span>
                                        <span>-{cart.remise?.toFixed(2)} DT</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span>Livraison</span>
                                    <span>{cart.fraisLivraison === 0
                                        ? 'Gratuit' : `${cart.fraisLivraison} DT`}</span>
                                </div>
                                <div className="flex justify-between font-bold text-gray-800 text-base border-t pt-2">
                                    <span>Total</span>
                                    <span>{cart.totalTTC?.toFixed(2)} DT</span>
                                </div>
                            </div>

                            {/* Coupon */}
                            {cart.couponCode ? (
                                <div className="flex items-center justify-between bg-green-50 p-2 rounded-lg">
                  <span className="text-green-700 text-sm font-medium">
                    🎟 {cart.couponCode}
                  </span>
                                    <button onClick={removeCoupon}
                                            className="text-red-500 text-xs hover:underline">
                                        Retirer
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        placeholder="Code promo"
                                        className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button onClick={applyCoupon}
                                            className="bg-gray-800 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700">
                                        Appliquer
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={passerCommande}
                                className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 font-medium transition"
                            >
                                Commander
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}