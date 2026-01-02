'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, LogOut, ShoppingCart } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout } from '@/lib/auth';
import type { CartItem } from '@/lib/types';

export default function CheckoutPage() {
    const router = useRouter();
    const user = getUser();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        paymentMethod: 'Transfer Bank'
    });

    const [cart, setCart] = useState<CartItem[]>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('cart');
            return saved ? JSON.parse(saved) : [];
        }
        return [];
    });

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const orderData = {
                customerName: formData.name,
                customerPhone: formData.phone,
                shippingAddress: `${formData.address}, ${formData.city}, ${formData.postalCode}`,
                shippingCost: shipping,
                items: cart.map(item => ({
                    productId: item.product.id,
                    name: item.product.name,
                    variantSize: item.selectedVariant.size,
                    qty: item.quantity,
                    price: item.selectedVariant.sellPrice
                }))
            };

            const { data } = await api.post('/orders', orderData);
            localStorage.removeItem('cart');
            router.push(`/orders/${data.id}`);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal membuat pesanan');
        } finally {
            setLoading(false);
        }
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

                            <div className="flex items-center space-x-2">
                                <User className="h-5 w-5 text-stone-700" />
                                <span className="text-sm text-stone-700">Hai, {user?.name?.split(' ')[0]}</span>
                                <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Checkout</h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Shipping Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg p-6 shadow-sm">
                            <h2 className="text-xl font-serif text-stone-900 mb-6">Alamat Pengiriman</h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-stone-700 mb-2">Nama Lengkap</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-stone-700 mb-2">Nomor Telepon</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-stone-700 mb-2">Alamat Lengkap</label>
                                    <input
                                        type="text"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">Kota</label>
                                        <input
                                            type="text"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                            className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">Kode Pos</label>
                                        <input
                                            type="text"
                                            value={formData.postalCode}
                                            onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                                            className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <h3 className="text-lg font-serif text-stone-900 mb-4">Metode Pembayaran</h3>
                                    <div className="p-4 border-2 border-amber-800 rounded-lg bg-amber-50">
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="radio"
                                                name="payment"
                                                checked={true}
                                                readOnly
                                                className="w-4 h-4 text-amber-800"
                                            />
                                            <span className="text-stone-700 font-medium">Transfer Bank</span>
                                        </div>
                                        <p className="text-xs text-stone-600 mt-2 ml-7">Transfer ke rekening BCA setelah pesanan dibuat</p>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Memproses...' : 'Buat Pesanan'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg p-6 shadow-sm sticky top-4">
                            <h2 className="text-xl font-serif text-stone-900 mb-6">Ringkasan Pesanan</h2>

                            <div className="space-y-4 mb-6">
                                {cart.map(item => (
                                    <div key={item.product.id} className="flex gap-3">
                                        <div className="w-16 h-16 bg-gradient-to-br from-amber-50 to-stone-100 rounded flex items-center justify-center flex-shrink-0">
                                            {item.product.imageUrl ? (
                                                <img src={`http://172.10.10.237:5260${item.product.imageUrl}`} alt={item.product.name} className="w-full h-full object-cover rounded" />
                                            ) : (
                                                <span className="text-2xl">🧴</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-stone-900">{item.product.name}</p>
                                            <p className="text-xs text-stone-400">{item.selectedVariant.size}</p>
                                            <p className="text-xs text-stone-500">Qty: {item.quantity}</p>
                                            <p className="text-sm text-amber-800 font-bold">Rp {(item.selectedVariant.sellPrice * item.quantity).toLocaleString('id-ID')}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 pt-4 border-t border-stone-200">
                                <div className="flex justify-between text-stone-700">
                                    <span>Subtotal:</span>
                                    <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-stone-700">
                                    <span>Ongkir:</span>
                                    <span>Rp {shipping.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold text-stone-900 pt-2 border-t border-stone-200">
                                    <span>Total:</span>
                                    <span>Rp {total.toLocaleString('id-ID')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
