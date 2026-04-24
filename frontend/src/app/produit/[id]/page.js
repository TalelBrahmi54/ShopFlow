'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import { ShoppingCart, Star, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';

export default function ProductPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [quantite, setQuantite] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);

    useEffect(() => {
        fetchProduct();
        fetchReviews();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const res = await api.get(`/api/products/${id}`);
            setProduct(res.data);
        } catch (err) {
            toast.error('Produit introuvable');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const res = await api.get(`/api/reviews/product/${id}`);
            setReviews(res.data);
        } catch (err) {
            console.error(err);
        }
    };
    const isSeller = user?.role === 'SELLER';
 const handleAddToCart = async () => {
    if (isSeller) {
        toast.error('Les vendeurs ne peuvent pas ajouter au panier');
        return;
    }

    if (!user) {
        toast.error('Connectez-vous pour ajouter au panier');
        return;
    }

    setAddingToCart(true);
    try {
        await api.post('/api/cart/items', {
            productId: product.id,
            variantId: selectedVariant?.id || null,
            quantite,
        });
        toast.success('Ajouté au panier !');
    } catch (err) {
        toast.error(err.response?.data?.message || 'Erreur');
    } finally {
        setAddingToCart(false);
    }
};

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
                    <div className="h-96 bg-gray-200 rounded-xl" />
                </div>
            </div>
        );
    }

    if (!product) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-5xl mx-auto px-4 py-8">
                <button 
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 font-medium"
                >
                    <ArrowLeft size={18} /> Retour
                </button>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Image */}
                    <div className="bg-gray-50 rounded-xl aspect-square flex items-center justify-center overflow-hidden border border-gray-100">
                        {product.images?.length > 0 ? (
                            <img
                                src={product.images[0]}
                                alt={product.nom}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-gray-400">Pas d'image</span>
                        )}
                    </div>

                    {/* Infos */}
                    <div className="flex flex-col gap-4">
                        <h1 className="text-3xl font-bold text-gray-800">{product.nom}</h1>

                        <div className="flex items-center gap-3">
                            {product.prixPromo ? (
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold text-blue-600">{product.prixPromo} DT</span>
                                    <span className="text-lg text-gray-400 line-through">{product.prix} DT</span>
                                    <span className="text-red-600 text-sm font-bold bg-red-50 px-2 py-1 rounded">-{Math.round(product.pourcentageRemise * 100)}%</span>
                                </div>
                            ) : (
                                <span className="text-3xl font-bold text-blue-600">{product.prix} DT</span>
                            )}
                        </div>

                        {product.noteMoyenne && (
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={18}
                                        className={star <= product.noteMoyenne ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                                    />
                                ))}
                                <span className="text-gray-500 text-sm ml-2">({reviews.length} avis)</span>
                            </div>
                        )}

                        <p className="text-gray-600 leading-relaxed">{product.description}</p>

                        <div className="text-sm text-gray-500">
                            Stock : <span className="font-bold text-gray-800">{product.stock} unités</span>
                        </div>

                        {/* Variantes */}
                        {product.variantes?.length > 0 && (
                            <div className="space-y-3">
                                <p className="text-sm font-bold text-gray-700 uppercase tracking-wider">Options</p>
                                <div className="flex gap-2 flex-wrap">
                                    {product.variantes.map((v) => (
                                        <button
                                            key={v.id}
                                            onClick={() => setSelectedVariant(v)}
                                            className={`px-4 py-2 border rounded-xl text-sm font-medium transition ${
                                                selectedVariant?.id === v.id
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                                            }`}
                                        >
                                            {v.attribut}: {v.valeur}
                                            {v.prixDelta > 0 && ` (+${v.prixDelta} DT)`}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-auto space-y-4">
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-bold text-gray-700">Quantité</span>
                                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                                    <button 
                                        onClick={() => setQuantite(q => Math.max(1, q - 1))}
                                        className="px-4 py-2 hover:bg-gray-100 text-gray-600 transition"
                                    >-</button>
                                    <span className="px-4 font-bold text-gray-800">{quantite}</span>
                                    <button 
                                        onClick={() => setQuantite(q => Math.min(product.stock, q + 1))}
                                        className="px-4 py-2 hover:bg-gray-100 text-gray-600 transition"
                                    >+</button>
                                </div>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={addingToCart || product.stock === 0}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 transition font-bold flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-blue-200"
                            >
                                <ShoppingCart size={20} />
                                {product.stock === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Avis */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mt-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Avis clients ({reviews.length})</h2>
                    {reviews.length === 0 ? (
                        <p className="text-gray-500 italic">Aucun avis pour le moment.</p>
                    ) : (
                        <div className="space-y-6">
                            {reviews.map((review) => (
                                <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="font-bold text-gray-800">{review.customerNom}</span>
                                        <div className="flex">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star key={star} size={14} className={star <= review.note ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-gray-600 text-sm leading-relaxed">{review.commentaire}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}