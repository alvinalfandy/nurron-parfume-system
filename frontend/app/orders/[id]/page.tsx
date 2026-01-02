'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, User, LogOut, ShoppingCart, Upload, CreditCard } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout, isAuthenticated } from '@/lib/auth';

interface OrderDetail {
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    items: Array<{
        productId: string;
        name: string;
        variantSize: string;
        qty: number;
        price: number;
    }>;
    paymentProof?: string;
}

export default function OrderDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        setUser(getUser());

        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        fetchOrder();
    }, [params.id, router]); // Re-fetch when navigating back to this page

    const fetchOrder = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/orders/${params.id}`);
            setOrder(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <p className="text-stone-600">Order not found</p>
            </div>
        );
    }

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            'Pending': 'bg-yellow-100 text-yellow-800',
            'Paid': 'bg-blue-100 text-blue-800',
            'Packed': 'bg-purple-100 text-purple-800',
            'Shipped': 'bg-green-100 text-green-800',
            'Done': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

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
                            <Link href="/orders" className="text-amber-900 font-medium border-b-2 border-amber-900">Pesanan</Link>

                            <Link href="/cart">
                                <ShoppingCart className="h-5 w-5 text-stone-700 hover:text-amber-900" />
                            </Link>

                            <div className="flex items-center space-x-2">
                                <User className="h-5 w-5 text-stone-700" />
                                <span className="text-sm text-stone-700">Hi, {user?.name?.split(' ')[0] || 'Guest'}</span>
                                <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-6 py-8">
                <Link href="/orders" className="inline-flex items-center gap-2 text-stone-600 hover:text-amber-900 mb-6">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Pesanan
                </Link>

                <div className="bg-white rounded-lg shadow-sm p-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-serif text-stone-900">Pesanan #{order.orderNumber}</h1>
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                            {order.status}
                        </span>
                    </div>

                    <div className="border-t border-stone-200 pt-6">
                        <h2 className="text-lg font-serif text-stone-900 mb-4">Item Pesanan</h2>
                        <div className="space-y-3">
                            {order.items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-3 border-b border-stone-100 last:border-0">
                                    <div>
                                        <p className="font-medium text-stone-900">{item.name}</p>
                                        <p className="text-xs text-stone-400 mb-1">{item.variantSize}</p>
                                        <p className="text-sm text-stone-500">
                                            Qty: {item.qty} × Rp {(item.price || 0).toLocaleString('id-ID')}
                                        </p>
                                    </div>
                                    <p className="text-amber-800 font-bold">
                                        Rp {((item.price || 0) * item.qty).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 pt-6 border-t border-stone-200">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-serif text-stone-900">Total</span>
                                <span className="text-2xl font-bold text-amber-800">
                                    Rp {order.totalAmount.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>
                    </div>

                    {order.status === 'Pending' && (
                        <div className="mt-8 pt-6 border-t border-stone-200">
                            <h2 className="text-lg font-serif text-stone-900 mb-4">Informasi Pembayaran</h2>

                            <div className="p-6 border-2 border-amber-800 rounded-lg bg-amber-50">
                                <p className="text-sm font-medium text-stone-700 mb-2">Transfer Bank BCA</p>
                                <p className="text-3xl font-bold text-amber-900 mb-2">1234567890</p>
                                <p className="text-sm text-stone-600 mb-4">a.n. Nurron Parfume</p>
                                <p className="text-xs text-stone-500">
                                    Silakan transfer sesuai total pembayaran, lalu upload bukti transfer
                                </p>
                            </div>

                            <Link
                                href={`/orders/${order.id}/upload-proof`}
                                className="block w-full mt-6 bg-amber-800 hover:bg-amber-900 text-white text-center py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
                            >
                                <Upload className="h-5 w-5" />
                                Upload Bukti Pembayaran
                            </Link>
                        </div>
                    )}

                    {(order.status === 'Paid' || order.status === 'Packed' || order.status === 'Shipped') && (
                        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-blue-800 text-center font-medium mb-4">
                                ✓ Bukti pembayaran sudah diterima. Menunggu konfirmasi admin.
                            </p>
                            {order.paymentProof && (
                                <div className="max-w-xs mx-auto mb-4">
                                    <p className="text-xs text-center text-blue-600 mb-2">Bukti yang Anda upload:</p>
                                    <div className="aspect-square bg-white p-2 rounded shadow-sm border border-blue-100">
                                        <img
                                            src={api.getUri({ url: order.paymentProof })}
                                            alt="Bukti pembayaran"
                                            className="w-full h-full object-contain rounded"
                                            onClick={() => window.open(api.getUri({ url: order.paymentProof }), '_blank')}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {(order.status === 'Packed' || order.status === 'Shipped') && (
                        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-blue-800 text-center">
                                Pembayaran Anda sedang diproses. Kami akan update status segera!
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
