'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, LogOut, Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';
import type { Product, ProductVariant } from '@/lib/types';

interface VariantForm {
    size: string;
    costPrice: string;
    sellPrice: string;
    stock: string;
}

export default function EditProductPage() {
    const params = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [loadingProduct, setLoadingProduct] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        category: 'EDT',
        description: '',
        isActive: true
    });
    const [variants, setVariants] = useState<VariantForm[]>([
        { size: '10ml', costPrice: '', sellPrice: '', stock: '' }
    ]);
    const [image, setImage] = useState<File | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await api.get<Product>(`/products/${params.id}`);
                setFormData({
                    name: data.name,
                    brand: data.brand,
                    category: data.category,
                    description: data.description || '',
                    isActive: data.isActive
                });

                // Convert variants to form format
                if (data.variants && data.variants.length > 0) {
                    setVariants(data.variants.map(v => ({
                        size: v.size,
                        costPrice: v.costPrice.toString(),
                        sellPrice: v.sellPrice.toString(),
                        stock: v.stock.toString()
                    })));
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Gagal memuat data produk');
            } finally {
                setLoadingProduct(false);
            }
        };
        fetchProduct();
    }, [params.id]);

    const addVariant = () => {
        setVariants([...variants, { size: '', costPrice: '', sellPrice: '', stock: '' }]);
    };

    const removeVariant = (index: number) => {
        if (variants.length > 1) {
            setVariants(variants.filter((_, i) => i !== index));
        }
    };

    const updateVariant = (index: number, field: keyof VariantForm, value: string) => {
        const newVariants = [...variants];
        newVariants[index][field] = value;
        setVariants(newVariants);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('Name', formData.name);
            data.append('Brand', formData.brand);
            data.append('Category', formData.category);
            data.append('Description', formData.description);
            data.append('IsActive', formData.isActive.toString());

            // Add variants as JSON
            const variantsData = variants.map(v => ({
                size: v.size,
                costPrice: parseFloat(v.costPrice) || 0,
                sellPrice: parseFloat(v.sellPrice) || 0,
                stock: parseInt(v.stock) || 0
            }));
            data.append('Variants', JSON.stringify(variantsData));

            if (image) {
                data.append('image', image);
            }

            await api.put(`/products/${params.id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            router.push('/admin/products');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal mengupdate produk');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    if (loadingProduct) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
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

            <div className="max-w-4xl mx-auto px-6 py-8">
                <Link href="/admin/products" className="inline-flex items-center gap-2 text-stone-600 hover:text-amber-900 mb-6">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Daftar Produk
                </Link>

                <div className="bg-white rounded-lg shadow-sm p-8">
                    <h1 className="text-3xl font-serif text-stone-900 mb-8">Edit Produk</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-2">Nama Produk *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-2">Brand *</label>
                                <input
                                    type="text"
                                    value={formData.brand}
                                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                    className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-2">Kategori *</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                >
                                    <option value="EDT">EDT (Eau de Toilette)</option>
                                    <option value="EDP">EDP (Eau de Parfum)</option>
                                    <option value="Parfum">Parfum</option>
                                    <option value="Cologne">Cologne</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-2">Gambar Produk</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                                    className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Deskripsi</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                            />
                        </div>

                        {/* Variants Section */}
                        <div className="border-t border-stone-200 pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-serif text-stone-900">Ukuran & Harga</h2>
                                <button
                                    type="button"
                                    onClick={addVariant}
                                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah Ukuran
                                </button>
                            </div>

                            <div className="space-y-4">
                                {variants.map((variant, index) => (
                                    <div key={index} className="p-4 border-2 border-stone-200 rounded-lg bg-stone-50">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-medium text-stone-900">Ukuran #{index + 1}</h3>
                                            {variants.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeVariant(index)}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid md:grid-cols-4 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">Ukuran *</label>
                                                <input
                                                    type="text"
                                                    placeholder="10ml"
                                                    value={variant.size}
                                                    onChange={(e) => updateVariant(index, 'size', e.target.value)}
                                                    className="w-full px-3 py-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">Harga Modal *</label>
                                                <input
                                                    type="number"
                                                    placeholder="50000"
                                                    value={variant.costPrice}
                                                    onChange={(e) => updateVariant(index, 'costPrice', e.target.value)}
                                                    className="w-full px-3 py-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">Harga Jual *</label>
                                                <input
                                                    type="number"
                                                    placeholder="75000"
                                                    value={variant.sellPrice}
                                                    onChange={(e) => updateVariant(index, 'sellPrice', e.target.value)}
                                                    className="w-full px-3 py-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">Stock *</label>
                                                <input
                                                    type="number"
                                                    placeholder="10"
                                                    value={variant.stock}
                                                    onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                                                    className="w-full px-3 py-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                checked={formData.isActive}
                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                className="w-4 h-4 text-amber-800 border-stone-300 rounded focus:ring-amber-800"
                            />
                            <label className="ml-2 text-sm text-stone-700">Aktif (terlihat oleh customer)</label>
                        </div>

                        <div className="flex gap-4 pt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                            <Link
                                href="/admin/products"
                                className="flex-1 bg-stone-200 hover:bg-stone-300 text-stone-700 py-3 rounded-md font-medium transition-colors text-center"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
