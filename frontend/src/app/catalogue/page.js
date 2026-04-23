'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';

export default function CataloguePage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [page, selectedCategory]);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/api/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = { page, size: 12 };
            if (selectedCategory) {
                params.categoryId = selectedCategory;
            }
            const res = await api.get('/api/products', { params });
            setProducts(res.data.content || []);
            setTotalPages(res.data.totalPages || 0);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            
            <main className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Catalogue des produits</h1>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Filters */}
                    <div className="w-full md:w-64 flex-shrink-0">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="font-semibold text-gray-800 mb-4 uppercase text-xs tracking-wider">Catégories</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => { setSelectedCategory(''); setPage(0); }}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                                        selectedCategory === '' 
                                        ? 'bg-blue-600 text-white font-bold' 
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    Toutes
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => { setSelectedCategory(cat.id); setPage(0); }}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                                            selectedCategory === cat.id 
                                            ? 'bg-blue-600 text-white font-bold' 
                                            : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        {cat.nom}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Product Feed */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-80" />
                                ))}
                            </div>
                        ) : products.length === 0 ? (
                            <div className="bg-white p-12 rounded-xl text-center border border-gray-200">
                                <p className="text-gray-500">Aucun produit trouvé dans cette catégorie.</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {products.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="mt-12 flex justify-center items-center gap-4">
                                        <button
                                            onClick={() => { setPage(p => Math.max(0, p - 1)); window.scrollTo(0,0); }}
                                            disabled={page === 0}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                        >
                                            Précédent
                                        </button>
                                        <span className="text-sm text-gray-600 font-medium">
                                            Page {page + 1} sur {totalPages}
                                        </span>
                                        <button
                                            onClick={() => { setPage(p => Math.min(totalPages - 1, p + 1)); window.scrollTo(0,0); }}
                                            disabled={page === totalPages - 1}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                        >
                                            Suivant
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>

            <footer className="bg-white border-t border-gray-200 py-12 mt-20">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-gray-500 text-sm">© 2026 ShopFlow. Tous droits réservés.</p>
                </div>
            </footer>
        </div>
    );
}