'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

export default function ProductCard({ product }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition">
      <Link href={`/produit/${product.id}`}>
        <div className="aspect-square bg-gray-100 relative">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.nom}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              Sans image
            </div>
          )}
          {product.prixPromo && (
            <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded">
              PROMO
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/produit/${product.id}`}>
          <h3 className="font-semibold text-gray-800 mb-1 truncate hover:text-blue-600">
            {product.nom}
          </h3>
        </Link>
        <p className="text-gray-500 text-xs mb-3 line-clamp-2 h-8">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            {product.prixPromo ? (
              <>
                <span className="text-lg font-bold text-blue-600">{product.prixPromo} DT</span>
                <span className="text-xs text-gray-400 line-through">{product.prix} DT</span>
              </>
            ) : (
              <span className="text-lg font-bold text-blue-600">{product.prix} DT</span>
            )}
          </div>
          <button className="p-2 bg-gray-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition">
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}