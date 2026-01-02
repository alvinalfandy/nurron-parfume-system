'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, LogOut, Eye } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';

interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    paymentProof?: string;
}

export default function AdminOrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProof, setSelectedProof] = useState<string | null>(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await api.get('/orders');
            setOrders(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            await api.patch(`/orders/${id}/status`, { status });
            fetchOrders();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal mengupdate status');
        }
    };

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

    return (
        <div className="min-h-screen bg-stone-50 relative">
            {/* Modal Proof */}
            {selectedProof && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedProof(null)}>
                    <div className="relative bg-white p-2 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedProof(null)}
                            className="absolute top-2 right-2 p-1 bg-stone-200 rounded-full hover:bg-stone-300 z-10"
                        >
                            <LogOut className="h-4 w-4 rotate-45" /> {/* Use LogOut as Close Icon (X like) for simplicity, or just import X */}
                        </button>
                        <img
                            src={api.getUri({ url: selectedProof })}
                            alt="Bukti Bayar"
                            className="w-full h-auto object-contain max-h-[85vh] rounded"
                        />
                    </div>
                </div>
            )}

            {/* Navbar */}
            <nav className="bg-white border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <Link href="/admin/dashboard" className="text-2xl font-serif text-amber-900 italic">
                            Nurron Parfume Admin
                        </Link>

                        <div className="flex items-center space-x-8">
                            <Link href="/admin/dashboard" className="text-stone-700 hover:text-amber-900 font-medium">Dashboard</Link>
                            <Link href="/admin/products" className="text-stone-700 hover:text-amber-900 font-medium">Produk</Link>
                            <Link href="/admin/orders" className="text-amber-900 font-medium border-b-2 border-amber-900">Pesanan</Link>
                            <Link href="/admin/reports" className="text-stone-700 hover:text-amber-900 font-medium">Laporan</Link>

                            <button onClick={handleLogout} className="text-stone-500 hover:text-red-600 flex items-center gap-2">
                                <LogOut className="h-4 w-4" />
                                <span className="text-sm">Keluar</span>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Kelola Pesanan</h1>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-stone-100 border-b border-stone-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">No. Pesanan</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Customer</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Tanggal</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Bukti Bayar</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Total</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-stone-50">
                                        <td className="px-6 py-4 font-medium text-stone-900">#{order.orderNumber}</td>
                                        <td className="px-6 py-4 text-stone-700">{order.customerName}</td>
                                        <td className="px-6 py-4 text-stone-600 text-sm">
                                            {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                        </td>
                                        <td className="px-6 py-4">
                                            {order.paymentProof ? (
                                                <button
                                                    onClick={() => setSelectedProof(order.paymentProof!)}
                                                    className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded hover:bg-amber-200 border border-amber-200 transition-colors"
                                                >
                                                    Lihat Bukti
                                                </button>
                                            ) : (
                                                <span className="text-xs text-stone-400 italic">Belum ada</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-amber-800 font-bold">
                                            Rp {order.totalAmount.toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={order.status}
                                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                                className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(order.status)}`}
                                            >
                                                <option value="Pending">Menunggu</option>
                                                <option value="Paid">Dibayar</option>
                                                <option value="Packed">Dikemas</option>
                                                <option value="Shipped">Dikirim</option>
                                                <option value="Done">Selesai</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                            >
                                                <Eye className="h-4 w-4" />
                                                <span className="text-sm">Lihat</span>
                                            </Link>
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
