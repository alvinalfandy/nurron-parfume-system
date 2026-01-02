'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, LogOut, ShoppingCart, MapPin } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout, isAuthenticated } from '@/lib/auth';

export default function AccountPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const currentUser = getUser();
        setUser(currentUser);

        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        if (currentUser) {
            setFormData({
                name: currentUser.name || '',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
                address: currentUser.address || ''
            });
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.put('/users/profile', formData);
            alert('Profile updated successfully!');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setFormData({
                        ...formData,
                        address: `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`
                    });
                },
                (error) => {
                    alert('Unable to get location: ' + error.message);
                }
            );
        } else {
            alert('Geolocation is not supported by your browser');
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
                            <Link href="/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan</Link>
                            <Link href="/account" className="text-amber-900 font-medium border-b-2 border-amber-900">Akun</Link>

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

            <div className="max-w-3xl mx-auto px-6 py-8">
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Account Settings</h1>

                <div className="bg-white rounded-lg shadow-sm p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                disabled
                                className="w-full px-4 py-3 border border-stone-300 rounded-md bg-stone-100 text-stone-500"
                            />
                            <p className="text-xs text-stone-500 mt-1">Email cannot be changed</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Phone Number</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full px-4 py-3 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-2">Address</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="flex-1 px-4 py-3 border border-stone-300 rounded-md focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                    placeholder="Enter your address"
                                />
                                <button
                                    type="button"
                                    onClick={handleGetLocation}
                                    className="px-4 py-3 border-2 border-amber-800 text-amber-800 hover:bg-amber-50 rounded-md transition-colors flex items-center gap-2"
                                >
                                    <MapPin className="h-5 w-5" />
                                    GPS
                                </button>
                            </div>
                            <p className="text-xs text-stone-500 mt-1">Click GPS to use your current location</p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
