'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { login as loginUser } from '@/lib/auth';

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data } = await api.post('/auth/login', formData);

            // Save token and user to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }

            if (data.user.role === 'Admin') {
                router.push('/admin/dashboard');
            } else {
                router.push('/products');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Login gagal');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center px-6">
            <div className="max-w-md w-full">
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 text-3xl font-serif text-amber-900 italic mb-2">
                        <Sparkles className="h-8 w-8" />
                        Nurron Parfume
                    </Link>
                    <p className="text-stone-600">Selamat datang! Silakan masuk untuk melanjutkan</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-2xl font-serif text-stone-900 mb-6">Masuk</h1>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                placeholder="email@anda.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Kata Sandi</label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-stone-600">
                            Belum punya akun?{' '}
                            <Link href="/register" className="text-amber-800 hover:text-amber-900 font-medium">
                                Daftar di sini
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="text-center mt-6">
                    <Link href="/" className="text-stone-600 hover:text-amber-900 text-sm">
                        ← Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </div>
    );
}
