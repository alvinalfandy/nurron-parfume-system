'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Sparkles, User, ShoppingCart, Package, LogOut, Search, SlidersHorizontal } from 'lucide-react';
import api from '@/lib/api';
import { isAuthenticated, getUser, logout } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setLoggedIn(isAuthenticated());
    setUser(getUser());

    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products?isActive=true');
        setProducts(data.slice(0, 3));
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-serif text-amber-900 italic">Nurron Parfume</span>
            </Link>

            <div className="flex items-center space-x-8">
              <Link href="/" className="text-amber-900 font-medium border-b-2 border-amber-900">Beranda</Link>
              <Link href="/products" className="text-stone-700 hover:text-amber-900 font-medium">Belanja</Link>
              <Link href="/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan Saya</Link>

              {loggedIn ? (
                <>
                  <Link href="/cart" className="relative">
                    <ShoppingCart className="h-5 w-5 text-stone-700 hover:text-amber-900" />
                  </Link>
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5 text-stone-700" />
                    <span className="text-sm text-stone-700">Hai, {user?.name?.split(' ')[0]}</span>
                    <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                </>
              ) : (
                <Link href="/login" className="text-stone-700 hover:text-amber-900 font-medium">Masuk</Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Banner */}
      <section className="relative h-[500px] bg-gradient-to-r from-amber-50 to-stone-100">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center">
          <div className="w-1/2">
            <h1 className="text-5xl font-serif text-stone-900 mb-4">
              Temukan<br />
              <span className="text-amber-900 italic">Aroma Khas Anda</span>
            </h1>
            <p className="text-lg text-stone-600 mb-8">Parfum Eksklusif Khusus untuk Anda</p>
            <Link href="/products" className="inline-block bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-md font-medium transition-colors">
              Belanja Sekarang
            </Link>
          </div>
          <div className="w-1/2 flex justify-end">
            <img
              src="/api/placeholder/500/400"
              alt="Botol parfum"
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-serif text-stone-900 mb-8">Produk Terlaris</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow group">
                  <div className="h-64 bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={`http://172.10.10.237:5260${product.imageUrl}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-6xl">🧴</span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-serif text-stone-900 mb-2">{product.name}</h3>
                    <p className="text-sm text-stone-500 mb-2">{product.brand}</p>
                    <p className="text-amber-800 font-bold text-2xl mb-4">
                      {product.variants && product.variants.length > 0 ? (
                        <>
                          Mulai dari Rp {Math.min(...product.variants.map(v => v.sellPrice)).toLocaleString('id-ID')}
                        </>
                      ) : (
                        'Hubungi kami'
                      )}
                    </p>
                    <Link
                      href="/products"
                      className="block w-full bg-amber-800 hover:bg-amber-900 text-white py-2 rounded-md font-medium transition-colors text-center"
                    >
                      Lihat Detail
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/products" className="inline-block border-2 border-amber-800 text-amber-800 hover:bg-amber-800 hover:text-white px-8 py-3 rounded-md font-medium transition-colors">
              Lihat Semua Produk
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-300 py-12 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-serif text-white mb-4 italic">Nurron Parfume</h3>
            <p className="text-sm">Premium perfume reseller with the best prices in Indonesia</p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products" className="hover:text-white">Products</Link></li>
              <li><Link href="/orders" className="hover:text-white">Orders</Link></li>
              <li><Link href="/account" className="hover:text-white">Account</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>📧 info@nurronparfume.com</li>
              <li>📱 +62 812-3456-7890</li>
              <li>📍 Arjosari, Malang</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-stone-800 text-center text-sm">
          <p>© 2024 Nurron Parfume. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
