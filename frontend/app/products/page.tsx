'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, User, LogOut, Search } from 'lucide-react';
import api from '@/lib/api';
import { getUser, logout as logoutUser } from '@/lib/auth';
import type { Product, ProductVariant } from '@/lib/types';

export default function ProductsPage() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [cartCount, setCartCount] = useState(0);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState('All');
    const [priceRange, setPriceRange] = useState(500000);
    const [selectedSize, setSelectedSize] = useState('All');

    // Selected variants for each product
    const [selectedVariants, setSelectedVariants] = useState<Record<string, ProductVariant>>({});

    // Success modal state
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [addedProduct, setAddedProduct] = useState<{ name: string, size: string } | null>(null);

    const categories = ['All', 'EDT', 'EDP', 'Parfum', 'Cologne'];
    const sizes = ['All', '10ml', '30ml', '50ml', '100ml'];

    useEffect(() => {
        const currentUser = getUser();
        setUser(currentUser);
        fetchProducts();
        updateCartCount();
    }, []);

    useEffect(() => {
        filterProducts();
    }, [products, searchQuery, category, priceRange, selectedSize]);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);

            // Initialize selected variants (first variant of each product)
            const initialVariants: Record<string, ProductVariant> = {};
            data.forEach((product: Product) => {
                if (product.variants && product.variants.length > 0) {
                    initialVariants[product.id] = product.variants[0];
                }
            });
            setSelectedVariants(initialVariants);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterProducts = () => {
        let filtered = products;

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.brand.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Category filter
        if (category !== 'All') {
            filtered = filtered.filter(p => p.category === category);
        }

        // Price filter - check if ANY variant is within range
        filtered = filtered.filter(p =>
            p.variants.some(v => v.sellPrice >= 0 && v.sellPrice <= priceRange)
        );

        // Size filter
        if (selectedSize !== 'All') {
            filtered = filtered.filter(p =>
                p.variants.some(v => v.size === selectedSize)
            );
        }

        setFilteredProducts(filtered);
    };

    const updateCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartCount(cart.length);
    };

    const handleVariantChange = (productId: string, variant: ProductVariant) => {
        setSelectedVariants(prev => ({
            ...prev,
            [productId]: variant
        }));
    };

    const addToCart = (product: Product) => {
        const variant = selectedVariants[product.id];
        if (!variant) {
            alert('Pilih ukuran terlebih dahulu');
            return;
        }

        if (variant.stock === 0) {
            alert('Stok habis untuk ukuran ini');
            return;
        }

        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingIndex = cart.findIndex((item: any) =>
            item.product.id === product.id && item.selectedVariant.size === variant.size
        );

        if (existingIndex > -1) {
            cart[existingIndex].quantity += 1;
        } else {
            cart.push({ product, selectedVariant: variant, quantity: 1 });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();

        // Show success modal instead of alert
        setAddedProduct({ name: product.name, size: variant.size });
        setShowSuccessModal(true);
    };

    const handleLogout = () => {
        logoutUser();
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-stone-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <Link href="/" className="text-2xl font-serif text-amber-900 italic">
                            Nurron Parfume
                        </Link>

                        {user ? (
                            <div className="flex items-center space-x-8">
                                <Link href="/" className="text-stone-700 hover:text-amber-900 font-medium">Beranda</Link>
                                <Link href="/products" className="text-amber-900 font-medium border-b-2 border-amber-900">Belanja</Link>
                                <Link href="/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan Saya</Link>

                                <Link href="/cart" className="relative">
                                    <ShoppingCart className="h-5 w-5 text-stone-700 hover:text-amber-900" />
                                    {cartCount > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-amber-800 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>

                                <div className="flex items-center space-x-2">
                                    <User className="h-5 w-5 text-stone-700" />
                                    <span className="text-sm text-stone-700">Hai, {user?.name?.split(' ')[0] || 'Tamu'}</span>
                                    <button onClick={handleLogout} className="text-stone-500 hover:text-red-600">
                                        <LogOut className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-6">
                                <Link href="/" className="text-stone-700 hover:text-amber-900 font-medium">Beranda</Link>
                                <Link href="/products" className="text-amber-900 font-medium border-b-2 border-amber-900">Belanja</Link>
                                <Link href="/login" className="text-stone-700 hover:text-amber-900 font-medium">Masuk</Link>
                                <Link href="/register" className="bg-amber-800 hover:bg-amber-900 text-white px-4 py-2 rounded-md font-medium transition-colors">
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <h1 className="text-4xl font-serif text-stone-900 mb-8">Semua Parfum</h1>

                {/* Search Bar */}
                <div className="mb-8">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
                        <input
                            type="text"
                            placeholder="Cari parfum..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="flex gap-8">
                    {/* Sidebar Filters */}
                    <div className="w-64 flex-shrink-0">
                        <div className="bg-white rounded-lg p-6 shadow-sm border border-stone-200 sticky top-24">
                            <h3 className="font-medium text-stone-900 mb-4">Filter</h3>

                            {/* Category Filter */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-stone-700 mb-3">Kategori</label>
                                <div className="space-y-2">
                                    {categories.map(cat => (
                                        <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={category === cat}
                                                onChange={() => setCategory(cat)}
                                                className="w-4 h-4 text-amber-800 border-stone-300 focus:ring-amber-800"
                                            />
                                            <span className="text-sm text-stone-700">{cat === 'All' ? 'Semua' : cat}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Size Filter */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-stone-700 mb-3">Ukuran</label>
                                <div className="space-y-2">
                                    {sizes.map(size => (
                                        <label key={size} className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="size"
                                                checked={selectedSize === size}
                                                onChange={() => setSelectedSize(size)}
                                                className="w-4 h-4 text-amber-800 border-stone-300 focus:ring-amber-800"
                                            />
                                            <span className="text-sm text-stone-700">{size === 'All' ? 'Semua' : size}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Price Range */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-stone-700 mb-3">Rentang Harga</label>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm text-stone-600">
                                        <span>0K</span>
                                        <span>500K</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="500000"
                                        step="10000"
                                        value={priceRange}
                                        onChange={(e) => setPriceRange(Number(e.target.value))}
                                        className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-800"
                                    />
                                    <p className="text-sm text-stone-600 text-center">
                                        Hingga Rp {priceRange.toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-3 gap-6">
                                {filteredProducts.map((product) => {
                                    const variant = selectedVariants[product.id] || product.variants[0];

                                    return (
                                        <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow group">
                                            <div className="h-64 bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center overflow-hidden">
                                                {product.imageUrl ? (
                                                    <img
                                                        src={`http://172.10.10.237:5260${product.imageUrl}`}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    />
                                                ) : (
                                                    <span className="text-6xl">🧴</span>
                                                )}
                                            </div>
                                            <div className="p-6">
                                                <h3 className="text-xl font-serif text-stone-900 mb-1">{product.name}</h3>
                                                <p className="text-sm text-stone-500 mb-3">{product.brand}</p>

                                                {/* Size Selector */}
                                                <div className="mb-4">
                                                    <label className="block text-xs font-medium text-stone-700 mb-2">Pilih Ukuran:</label>
                                                    <select
                                                        value={variant.size}
                                                        onChange={(e) => {
                                                            const newVariant = product.variants.find(v => v.size === e.target.value);
                                                            if (newVariant) handleVariantChange(product.id, newVariant);
                                                        }}
                                                        className="w-full px-3 py-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-amber-800 focus:border-transparent"
                                                    >
                                                        {product.variants.map(v => (
                                                            <option key={v.size} value={v.size} disabled={v.stock === 0}>
                                                                {v.size} - Rp {v.sellPrice.toLocaleString('id-ID')} {v.stock === 0 ? '(Habis)' : `(${v.stock} tersedia)`}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <p className="text-amber-800 font-bold text-2xl mb-4">
                                                    Rp {variant.sellPrice.toLocaleString('id-ID')}
                                                </p>

                                                <button
                                                    onClick={() => addToCart(product)}
                                                    disabled={variant.stock === 0}
                                                    className="w-full bg-amber-800 hover:bg-amber-900 text-white py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                                >
                                                    <ShoppingCart className="h-4 w-4" />
                                                    <span>{variant.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {filteredProducts.length === 0 && !loading && (
                            <div className="text-center py-20">
                                <p className="text-stone-500 text-lg">Tidak ada produk ditemukan</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 animate-slide-in">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                                <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-serif text-stone-900 mb-2">Berhasil!</h3>
                            <p className="text-stone-600 mb-6">
                                <span className="font-medium">{addedProduct?.name}</span> ({addedProduct?.size}) ditambahkan ke keranjang
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowSuccessModal(false)}
                                    className="flex-1 border-2 border-stone-300 text-stone-700 hover:bg-stone-50 py-3 rounded-md font-medium transition-colors"
                                >
                                    Belanja Lagi
                                </button>
                                <Link
                                    href="/cart"
                                    className="flex-1 bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-md font-medium transition-colors text-center"
                                >
                                    Ke Keranjang
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
