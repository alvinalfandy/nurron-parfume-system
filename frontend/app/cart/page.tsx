'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, Minus, ShoppingCart, User, LogOut } from 'lucide-react';
import { getUser, logout, isAuthenticated } from '@/lib/auth';
import type { CartItem } from '@/lib/types';

export default function CartPage() {
    const router = useRouter();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        setUser(getUser());

        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                const parsedCart = JSON.parse(savedCart);
                // Filter out invalid items (old structure without selectedVariant)
                const validCart = parsedCart.filter((item: CartItem) => {
                    return item.selectedVariant && item.selectedVariant.sellPrice !== undefined;
                });

                // If we filtered out items, update localStorage
                if (validCart.length !== parsedCart.length) {
                    console.log('[CART] Removed invalid cart items (old structure)');
                    localStorage.setItem('cart', JSON.stringify(validCart));
                }

                setCart(validCart);
            } catch (error) {
                console.error('[CART] Error parsing cart:', error);
                // Clear invalid cart
                localStorage.removeItem('cart');
                setCart([]);
            }
        }
    }, [router]);

    const updateQuantity = (productId: string, delta: number) => {
        const newCart = cart.map(item => {
            if (item.product.id === productId) {
                const newQuantity = Math.max(1, Math.min(item.selectedVariant.stock, item.quantity + delta));
                return { ...item, quantity: newQuantity };
            }
            return item;
        });
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
    };

    const removeItem = (productId: string) => {
        const newCart = cart.filter(item => item.product.id !== productId);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const subtotal = cart.reduce((sum, item) => sum + (item.selectedVariant.sellPrice * item.quantity), 0);
    const shipping = 10000;
    const total = subtotal + shipping;

    return (
        <div className="min-h-screen bg-stone-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <Link href="/" className="text-2xl font-serif text-amber-900 italic">Nurron Parfume</Link>

                        <div className="flex items-center space-x-8">
                            <Link href="/" className="text-stone-700 hover:text-amber-900 font-medium">Beranda</Link>
                            <Link href="/products" className="text-stone-700 hover:text-amber-900 font-medium">Belanja</Link>
                            <Link href="/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan Saya</Link>

                            <Link href="/cart" className="text-amber-900 font-medium">
                                <ShoppingCart className="h-5 w-5" />
                            </Link>

                            <div className="flex items-center space-x-2">
                                <User className="h-5 w-5 text-stone-700" />
                                <span className="text-sm text-stone-700">Hai, {user?.name?.split(' ')[0] || 'Tamu'}</span>
                                <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Keranjang Belanja</h1>

                {cart.length === 0 ? (
                    <div className="bg-white rounded-lg p-12 text-center shadow-sm">
                        <ShoppingCart className="h-16 w-16 text-stone-300 mx-auto mb-4" />
                        <p className="text-stone-600 text-lg mb-6">Keranjang belanja Anda kosong</p>
                        <Link href="/products" className="inline-block bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-md font-medium transition-colors">
                            Mulai Belanja
                        </Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item) => (
                                <div key={item.product.id} className="bg-white rounded-lg p-6 shadow-sm flex items-center gap-6">
                                    <div className="w-24 h-24 bg-gradient-to-br from-amber-50 to-stone-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        {item.product.imageUrl ? (
                                            <img
                                                src={`http://172.10.10.237:5260${item.product.imageUrl}`}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover rounded-lg"
                                            />
                                        ) : (
                                            <span className="text-3xl">🧴</span>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-lg font-serif text-stone-900 mb-1">{item.product.name}</h3>
                                        <p className="text-sm text-stone-500 mb-2">{item.selectedVariant.size}</p>
                                        <p className="text-amber-800 font-bold text-xl">
                                            Rp {item.selectedVariant.sellPrice.toLocaleString('id-ID')}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => updateQuantity(item.product.id, -1)}
                                            className="w-8 h-8 rounded border border-stone-300 flex items-center justify-center hover:bg-stone-100"
                                        >
                                            <Minus className="h-4 w-4" />
                                        </button>
                                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.product.id, 1)}
                                            className="w-8 h-8 rounded border border-stone-300 flex items-center justify-center hover:bg-stone-100"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => removeItem(item.product.id)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg p-6 shadow-sm sticky top-4">
                                <h2 className="text-xl font-serif text-stone-900 mb-6">Ringkasan Pesanan</h2>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-stone-700">
                                        <span>Subtotal:</span>
                                        <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div className="flex justify-between text-stone-700">
                                        <span>Ongkir:</span>
                                        <span>Rp {shipping.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div className="border-t border-stone-200 pt-3 flex justify-between text-lg font-bold text-stone-900">
                                        <span>Total:</span>
                                        <span>Rp {total.toLocaleString('id-ID')}</span>
                                    </div>
                                </div>

                                <Link
                                    href="/checkout"
                                    className="block w-full bg-amber-800 hover:bg-amber-900 text-white text-center py-3 rounded-md font-medium transition-colors mb-3"
                                >
                                    Lanjut ke Pembayaran
                                </Link>

                                <Link
                                    href="/products"
                                    className="block w-full border-2 border-stone-300 text-stone-700 hover:bg-stone-50 text-center py-3 rounded-md font-medium transition-colors"
                                >
                                    Lanjut Belanja
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
