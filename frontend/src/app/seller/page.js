'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, Package } from 'lucide-react';

export default function SellerPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        nom: '',
        description: '',
        prix: '',
        prixPromo: '',
        stock: '',
        categoryIds: [],
        images: [],
    });

    useEffect(() => {
        if (!loading) {
            if (!user || user.role !== 'SELLER') {
                router.push('/auth/login');
                return;
            }
            fetchMyProducts();
            fetchCategories();
        }
    }, [user, loading]);

    const fetchMyProducts = async () => {
        try {
            const res = await api.get('/api/products', {
                params: { page: 0, size: 50 }
            });
            // Filtrer les produits du vendeur connecté
            const myProducts = res.data.content.filter(
                p => p.sellerId === user?.id
            );
            setProducts(myProducts);
        } catch (err) {
            toast.error('Erreur chargement produits');
        } finally {
            setLoadingProducts(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/api/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCategoryChange = (categoryId) => {
        const id = Number(categoryId);
        setFormData(prev => ({
            ...prev,
            categoryIds: prev.categoryIds.includes(id)
                ? prev.categoryIds.filter(c => c !== id)
                : [...prev.categoryIds, id]
        }));
    };

    const resetForm = () => {
        setFormData({
            nom: '',
            description: '',
            prix: '',
            prixPromo: '',
            stock: '',
            categoryIds: [],
            images: [],
        });
        setEditingProduct(null);
        setShowForm(false);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            nom: product.nom,
            description: product.description || '',
            prix: product.prix,
            prixPromo: product.prixPromo || '',
            stock: product.stock,
            categoryIds: [],
            images: product.images || [],
        });
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                nom: formData.nom,
                description: formData.description,
                prix: Number(formData.prix),
                prixPromo: formData.prixPromo ? Number(formData.prixPromo) : null,
                stock: Number(formData.stock),
                categoryIds: formData.categoryIds,
                images: formData.images,
            };

            if (editingProduct) {
                await api.put(`/api/products/${editingProduct.id}`, payload);
                toast.success('Produit modifié !');
            } else {
                await api.post('/api/products', payload);
                toast.success('Produit créé !');
            }

            resetForm();
            fetchMyProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur');
        }
    };

    const handleDelete = async (productId) => {
        if (!confirm('Désactiver ce produit ?')) return;
        try {
            await api.delete(`/api/products/${productId}`);
            toast.success('Produit désactivé !');
            fetchMyProducts();
        } catch (err) {
            toast.error('Erreur suppression');
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Ma Boutique — Gestion Produits
                    </h1>
                    <button
                        onClick={() => { resetForm(); setShowForm(true); }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Nouveau Produit
                    </button>
                </div>

                {/* Formulaire Ajout/Modification */}
                {showForm && (
                    <div className="bg-white rounded-2xl shadow p-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            {editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nom du produit *
                                    </label>
                                    <input
                                        type="text"
                                        name="nom"
                                        value={formData.nom}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Stock *
                                    </label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={3}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Prix (DT) *
                                    </label>
                                    <input
                                        type="number"
                                        name="prix"
                                        value={formData.prix}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Prix Promo (DT) — optionnel
                                    </label>
                                    <input
                                        type="number"
                                        name="prixPromo"
                                        value={formData.prixPromo}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    URL Image — optionnel
                                </label>
                                <input
                                    type="text"
                                    placeholder="https://example.com/image.jpg"
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        images: e.target.value ? [e.target.value] : []
                                    }))}
                                    defaultValue={formData.images?.[0] || ''}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Catégories */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Catégories
                                </label>
                                <div className="flex gap-2 flex-wrap">
                                    {categories.map(cat => (
                                        <label key={cat.id}
                                            className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.categoryIds.includes(cat.id)}
                                                onChange={() => handleCategoryChange(cat.id)}
                                                className="rounded"
                                            />
                                            <span className="text-sm text-gray-700">{cat.nom}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                                >
                                    {editingProduct ? 'Modifier' : 'Créer'}
                                </button>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
                                >
                                    Annuler
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Liste des produits */}
                {loadingProducts ? (
                    <div className="grid grid-cols-1 gap-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl h-20 animate-pulse" />
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow">
                        <Package size={60} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-xl">
                            Aucun produit. Créez votre premier produit !
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                                        Produit
                                    </th>
                                    <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                                        Prix
                                    </th>
                                    <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                                        Stock
                                    </th>
                                    <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                                        Statut
                                    </th>
                                    <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.map(product => (
                                    <tr key={product.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800">{product.nom}</p>
                                                <p className="text-sm text-gray-500">
                                                    {product.categories?.join(', ')}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {product.prix} DT
                                                </p>
                                                {product.prixPromo && (
                                                    <p className="text-sm text-red-500">
                                                        Promo: {product.prixPromo} DT
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${product.stock < 10
                                                ? 'text-red-500'
                                                : 'text-green-600'
                                                }`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.actif
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                                }`}>
                                                {product.actif ? 'Actif' : 'Désactivé'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="text-blue-600 hover:text-blue-800 p-1"
                                                    title="Modifier"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="text-red-500 hover:text-red-700 p-1"
                                                    title="Désactiver"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}