'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarChart3, Package, DollarSign, TrendingUp, LogOut, ShoppingBag } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DailySalesDto {
    date: string;
    revenue: number;
    orders: number;
}

interface Stats {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    dailySales: DailySalesDto[];
}

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState<Stats>({
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalProducts: 0,
        dailySales: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/dashboard/stats');
            setStats(data);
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
                            <Link href="/admin/dashboard" className="text-amber-900 font-medium border-b-2 border-amber-900">Dashboard</Link>
                            <Link href="/admin/products" className="text-stone-700 hover:text-amber-900 font-medium">Produk</Link>
                            <Link href="/admin/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan</Link>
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
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Dashboard</h1>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                    </div>
                ) : (
                    <>
                        {/* Stats Cards */}
                        <div className="grid md:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-amber-800">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Total Pendapatan</p>
                                    <DollarSign className="h-8 w-8 text-amber-800" />
                                </div>
                                <p className="text-3xl font-bold text-stone-900">
                                    Rp {(stats.totalRevenue || 0).toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-blue-600">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Total Pesanan</p>
                                    <ShoppingBag className="h-8 w-8 text-blue-600" />
                                </div>
                                <p className="text-3xl font-bold text-stone-900">{stats.totalOrders || 0}</p>
                            </div>

                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-orange-600">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Pesanan Pending</p>
                                    <TrendingUp className="h-8 w-8 text-orange-600" />
                                </div>
                                <p className="text-3xl font-bold text-stone-900">{stats.pendingOrders || 0}</p>
                            </div>

                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-green-600">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Total Produk</p>
                                    <Package className="h-8 w-8 text-green-600" />
                                </div>
                                <p className="text-3xl font-bold text-stone-900">{stats.totalProducts || 0}</p>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="bg-white rounded-lg p-6 shadow-sm mb-8">
                            <h2 className="text-2xl font-serif text-stone-900 mb-6">Grafik Penjualan 7 Hari Terakhir</h2>
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.dailySales}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="date"
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                        />
                                        <YAxis tickFormatter={(value) => `Rp${(value / 1000)}k`} />
                                        <Tooltip
                                            formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, 'Pendapatan']}
                                            labelFormatter={(label) => new Date(label).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                                        />
                                        <Bar dataKey="revenue" fill="#92400e" radius={[4, 4, 0, 0]} name="Pendapatan" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-lg p-6 shadow-sm">
                            <h2 className="text-2xl font-serif text-stone-900 mb-6">Aksi Cepat</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                <Link
                                    href="/admin/products/add"
                                    className="p-6 border-2 border-stone-200 rounded-lg hover:border-amber-800 hover:bg-amber-50 transition-all text-center"
                                >
                                    <Package className="h-12 w-12 text-amber-800 mx-auto mb-3" />
                                    <p className="font-medium text-stone-900">Tambah Produk Baru</p>
                                </Link>

                                <Link
                                    href="/admin/orders"
                                    className="p-6 border-2 border-stone-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition-all text-center"
                                >
                                    <ShoppingBag className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                                    <p className="font-medium text-stone-900">Kelola Pesanan</p>
                                </Link>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
