'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, User, LogOut, ShoppingCart, Eye } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout, isAuthenticated } from '@/lib/auth';

interface Order {
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
}

export default function OrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        setUser(getUser());

        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const fetchOrders = async () => {
            try {
                const { data } = await api.get('/orders/my');
                setOrders(data);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [router]);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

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

    const getStatusText = (status: string) => {
        const statusMap: Record<string, string> = {
            'Pending': 'Menunggu',
            'Paid': 'Dibayar',
            'Packed': 'Dikemas',
            'Shipped': 'Dikirim',
            'Done': 'Selesai'
        };
        return statusMap[status] || status;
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
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Pesanan Saya</h1>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bg-white rounded-lg p-12 text-center shadow-sm">
                        <Package className="h-16 w-16 text-stone-300 mx-auto mb-4" />
                        <p className="text-stone-600 text-lg mb-6">Belum ada pesanan</p>
                        <Link href="/products" className="inline-block bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-md font-medium transition-colors">
                            Mulai Belanja
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div key={order.id} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-2">
                                            <h3 className="text-lg font-serif text-stone-900">Pesanan #{order.orderNumber}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                                {getStatusText(order.status)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-stone-500 mb-1">
                                            {new Date(order.createdAt).toLocaleDateString('id-ID', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                        <p className="text-xl font-bold text-amber-800">
                                            Rp {order.totalAmount.toLocaleString('id-ID')}
                                        </p>
                                    </div>

                                    <div className="flex gap-3">
                                        {order.status === 'Pending' && (
                                            <Link
                                                href={`/orders/${order.id}/upload-proof`}
                                                className="bg-amber-800 hover:bg-amber-900 text-white px-6 py-2 rounded-md font-medium transition-colors"
                                            >
                                                Upload Bukti
                                            </Link>
                                        )}
                                        <Link
                                            href={`/orders/${order.id}`}
                                            className="border-2 border-stone-300 text-stone-700 hover:bg-stone-50 px-6 py-2 rounded-md font-medium transition-colors flex items-center gap-2"
                                        >
                                            <Eye className="h-4 w-4" />
                                            Lihat Detail
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
