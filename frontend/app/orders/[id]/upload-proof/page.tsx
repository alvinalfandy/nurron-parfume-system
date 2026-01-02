'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, User, LogOut, ShoppingCart, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout } from '@/lib/auth';

export default function UploadProofPage() {
    const params = useParams();
    const router = useRouter();
    const [proof, setProof] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const user = getUser();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!proof) {
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('OrderId', params.id as string);
            formData.append('Method', 'Bank Transfer');
            formData.append('proof', proof);

            await api.post('/payments/upload-proof', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setSuccess(true);

            // Auto redirect after 2 seconds
            setTimeout(() => {
                router.push(`/orders/${params.id}`);
            }, 2000);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal upload bukti pembayaran');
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
                        <Link href="/" className="text-2xl font-serif text-amber-900 italic">Nurron Parfume</Link>

                        <div className="flex items-center space-x-8">
                            <Link href="/" className="text-stone-700 hover:text-amber-900 font-medium">Beranda</Link>
                            <Link href="/products" className="text-stone-700 hover:text-amber-900 font-medium">Belanja</Link>
                            <Link href="/orders" className="text-amber-900 font-medium">Pesanan</Link>

                            <Link href="/cart">
                                <ShoppingCart className="h-5 w-5 text-stone-700 hover:text-amber-900" />
                            </Link>

                            <div className="flex items-center space-x-2">
                                <User className="h-5 w-5 text-stone-700" />
                                <span className="text-sm text-stone-700">Hi, {user?.name?.split(' ')[0]}</span>
                                <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-6 py-8">
                <Link href={`/orders/${params.id}`} className="inline-flex items-center gap-2 text-stone-600 hover:text-amber-900 mb-6">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Pesanan
                </Link>

                {success ? (
                    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                        <h1 className="text-3xl font-serif text-stone-900 mb-4">Berhasil!</h1>
                        <p className="text-lg text-stone-600 mb-2">
                            Bukti pembayaran berhasil diupload
                        </p>
                        <p className="text-sm text-stone-500">
                            Pesanan Anda sedang menunggu konfirmasi admin
                        </p>
                        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-stone-500">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-amber-800 border-t-transparent"></div>
                            <span>Mengalihkan ke halaman pesanan...</span>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm p-8">
                        <h1 className="text-3xl font-serif text-stone-900 mb-6">Upload Bukti Pembayaran</h1>

                        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm font-medium text-blue-900 mb-2">Informasi Transfer Bank:</p>
                            <p className="text-sm text-blue-800">Bank BCA: <span className="font-bold">1234567890</span></p>
                            <p className="text-sm text-blue-800">a.n. Nurron Parfume</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-2">
                                    Upload Bukti Transfer *
                                </label>
                                <div className="border-2 border-dashed border-stone-300 rounded-lg p-8 text-center hover:border-amber-800 transition-colors">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setProof(e.target.files?.[0] || null)}
                                        className="hidden"
                                        id="proof-upload"
                                        required
                                    />
                                    <label htmlFor="proof-upload" className="cursor-pointer">
                                        <Upload className="h-12 w-12 text-stone-400 mx-auto mb-3" />
                                        <p className="text-stone-600 mb-1">
                                            {proof ? proof.name : 'Klik untuk upload atau drag and drop'}
                                        </p>
                                        <p className="text-sm text-stone-500">JPG, PNG (Maks 5MB)</p>
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Mengupload...' : 'Upload Bukti'}
                                </button>
                                <Link
                                    href={`/orders/${params.id}`}
                                    className="flex-1 border-2 border-stone-300 text-stone-700 hover:bg-stone-50 py-3 rounded-md font-medium transition-colors text-center"
                                >
                                    Batal
                                </Link>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
