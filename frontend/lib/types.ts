export interface ProductVariant {
    size: string; // "10ml", "30ml", "50ml"
    costPrice: number;
    sellPrice: number;
    stock: number;
}

export interface Product {
    id: string;
    name: string;
    brand: string;
    category: string;
    variants: ProductVariant[]; // Multiple size options
    description: string;
    imageUrl: string;
    isActive: boolean;
    createdAt: string;
}

export interface CartItem {
    product: Product;
    selectedVariant: ProductVariant; // Which size was selected
    quantity: number;
}

export interface OrderItem {
    productId: string;
    name: string;
    qty: number;
    price: number;
}

export interface Order {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    items: OrderItem[];
    totalAmount: number;
    status: string;
    shippingAddress: string;
    phone: string;
    notes: string;
    createdAt: string;
}

export interface Payment {
    id: string;
    orderId: string;
    method: string;
    proofUrl: string;
    status: string;
    verifiedAt?: string;
    createdAt: string;
}

export interface DashboardStats {
    todayRevenue: number;
    monthRevenue: number;
    totalOrders: number;
    totalProfit: number;
    topProducts: Array<{
        productName: string;
        totalSold: number;
        revenue: number;
    }>;
    dailySales: Array<{
        date: string;
        revenue: number;
        orders: number;
    }>;
}
