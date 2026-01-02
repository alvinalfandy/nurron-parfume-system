'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, LogOut, Plus, Edit, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';
import type { Product } from '@/lib/types';

export default function AdminProductsPage() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Yakin ingin menghapus produk ini?')) return;

        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal menghapus produk');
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
                            <Link href="/admin/dashboard" className="text-stone-700 hover:text-amber-900 font-medium">Dashboard</Link>
                            <Link href="/admin/products" className="text-amber-900 font-medium border-b-2 border-amber-900">Produk</Link>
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
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-serif text-stone-900">Kelola Produk</h1>
                    <Link
                        href="/admin/products/add"
                        className="bg-amber-800 hover:bg-amber-900 text-white px-6 py-3 rounded-md font-medium transition-colors flex items-center gap-2"
                    >
                        <Plus className="h-5 w-5" />
                        Tambah Produk
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-stone-100 border-b border-stone-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Nama Produk</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Brand</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Kategori</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Varian</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-stone-50">
                                        <td className="px-6 py-4 font-medium text-stone-900">{product.name}</td>
                                        <td className="px-6 py-4 text-stone-700">{product.brand}</td>
                                        <td className="px-6 py-4 text-stone-700">{product.category}</td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                {product.variants.map((variant, idx) => (
                                                    <div key={idx} className="text-xs">
                                                        <span className="font-medium text-stone-900">{variant.size}</span>
                                                        <span className="text-stone-500"> - </span>
                                                        <span className="text-amber-800">Rp {variant.sellPrice.toLocaleString('id-ID')}</span>
                                                        <span className="text-stone-500"> ({variant.stock} pcs)</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {product.isActive ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <Link
                                                    href={`/admin/products/edit/${product.id}`}
                                                    className="text-blue-600 hover:text-blue-700"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {products.length === 0 && (
                            <div className="text-center py-12 text-stone-500">
                                Belum ada produk. Klik "Tambah Produk" untuk menambah produk baru.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
