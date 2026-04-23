'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ShoppingCart, User, LogOut, Package } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-blue-600">
            ShopFlow
          </Link>
          
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-600">
            <Link href="/catalogue" className="hover:text-blue-600">Explorer</Link>
            {user?.role === 'ADMIN' && <Link href="/admin" className="hover:text-blue-600">Admin</Link>}
            {user?.role === 'SELLER' && <Link href="/seller" className="hover:text-blue-600">Boutique</Link>}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              {user.role === 'CUSTOMER' && (
                <>
                  <Link href="/panier" className="text-gray-600 hover:text-blue-600 relative">
                    <ShoppingCart size={20} />
                  </Link>
                  <Link href="/commandes" className="text-gray-600 hover:text-blue-600">
                    <Package size={20} />
                  </Link>
                </>
              )}
              
              <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                <span className="text-sm font-medium text-gray-700">{user.prenom}</span>
                <button 
                  onClick={logout}
                  className="text-gray-500 hover:text-red-600 p-1"
                  title="Déconnexion"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/auth/login" className="text-sm font-medium text-gray-600 hover:text-blue-600">
                Connexion
              </Link>
              <Link href="/auth/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                S'inscrire
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}