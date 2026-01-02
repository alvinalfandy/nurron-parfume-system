'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, CheckCircle, XCircle, LogOut } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';

interface OrderDetail {
    id: string;
    userName: string; // Changed from customerName (API: UserName)
    phone: string;    // API: Phone
    shippingAddress: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: Array<{
        name: string;      // API: Name
        variantSize: string; // API: VariantSize
        qty: number;       // API: Qty
        price: number;
    }>;
    paymentProof?: string; // API: PaymentProof
}

export default function AdminOrderDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrder();
    }, []);

    const fetchOrder = async () => {
        try {
            const { data } = await api.get(`/orders/${params.id}`);
            setOrder(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyPayment = async (status: 'Verified' | 'Rejected') => {
        if (!order) return;

        try {
            // Updated endpoint: PUT /api/payments/{orderId}/verify
            await api.put(`/payments/${order.id}/verify`, { status });
            fetchOrder();
            alert(status === 'Verified' ? 'Pembayaran diverifikasi!' : 'Pembayaran ditolak!');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal verifikasi pembayaran');
        }
    };

    const updateStatus = async (status: string) => {
        try {
            await api.patch(`/orders/${params.id}/status`, { status });
            fetchOrder();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal update status');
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
                <p className="text-stone-600">Pesanan tidak ditemukan</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50">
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
                <Link href="/admin/orders" className="inline-flex items-center gap-2 text-stone-600 hover:text-amber-900 mb-6">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Pesanan
                </Link>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Order Details */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h1 className="text-3xl font-serif text-stone-900">Pesanan #{order.id.slice(-6).toUpperCase()}</h1>
                                    <p className="text-sm text-stone-500 mt-1">
                                        {new Date(order.createdAt).toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                                <select
                                    value={order.status}
                                    onChange={(e) => updateStatus(e.target.value)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium border-0 cursor-pointer ${getStatusColor(order.status)}`}
                                >
                                    <option value="Pending">Menunggu</option>
                                    <option value="Paid">Dibayar</option>
                                    <option value="Packed">Dikemas</option>
                                    <option value="Shipped">Dikirim</option>
                                    <option value="Done">Selesai</option>
                                </select>
                            </div>

                            <div className="border-t border-stone-200 pt-6">
                                <h2 className="text-lg font-serif text-stone-900 mb-4">Informasi Customer</h2>
                                <div className="space-y-2 text-sm">
                                    <p><span className="text-stone-500">Nama:</span> <span className="text-stone-900 font-medium">{order.userName}</span></p>
                                    <p><span className="text-stone-500">Telepon:</span> <span className="text-stone-900">{order.phone || '-'}</span></p>
                                    <p><span className="text-stone-500">Alamat:</span> <span className="text-stone-900">{order.shippingAddress}</span></p>
                                </div>
                            </div>

                            <div className="border-t border-stone-200 pt-6 mt-6">
                                <h2 className="text-lg font-serif text-stone-900 mb-4">Item Pesanan</h2>
                                <div className="space-y-3">
                                    {order.items.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center py-3 border-b border-stone-100 last:border-0">
                                            <div>
                                                <p className="font-medium text-stone-900">{item.name} ({item.variantSize})</p>
                                                <p className="text-sm text-stone-500">Jumlah: {item.qty}</p>
                                            </div>
                                            <p className="text-amber-800 font-bold">
                                                Rp {(item.price * item.qty).toLocaleString('id-ID')}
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
                        </div>
                    </div>

                    {/* Payment Verification */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                            <h2 className="text-xl font-serif text-stone-900 mb-4">Verifikasi Pembayaran</h2>

                            {order.paymentProof ? (
                                <>
                                    <div className="mb-6">
                                        <p className="text-sm text-stone-500 mb-2">Bukti Pembayaran</p>
                                        <div className="aspect-square bg-stone-100 rounded-lg overflow-hidden border border-stone-200">
                                            <img
                                                src={api.getUri({ url: order.paymentProof })}
                                                alt="Bukti pembayaran"
                                                className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform bg-white"
                                                onClick={() => window.open(api.getUri({ url: order.paymentProof }), '_blank')}
                                            />
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleVerifyPayment('Verified')}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            Valid
                                        </button>
                                        <button
                                            onClick={() => handleVerifyPayment('Rejected')}
                                            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <XCircle className="h-4 w-4" />
                                            Tolak
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-8">
                                    <Package className="h-12 w-12 text-stone-300 mx-auto mb-3" />
                                    <p className="text-stone-500 text-sm">Belum ada bukti pembayaran yang diupload customer.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
