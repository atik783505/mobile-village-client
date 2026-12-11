export interface ProductData {
    id?: string;
    name: string;
    shortDescription?: string;
    fullDescription?: string;
    category: string;
    price: number;
    stock?: number;
    images?: string[];
    brand?: string | null;
    sku: string | null;
    discountPrice?: number | null;
    saleEndsAt?: string | null;
    isAvailable?: boolean;
    isFeatured?: boolean;
    isPreorder?: boolean;
    specifications?: Record<string, string | number | boolean> | null;
    avgRating?: number | null;
    reviews?: ReviewData[];
}

export interface ReviewData {
    id: string;
    rating: number;
    comment?: string | null;
    createdAt: string;
    user: { id: string; name: string; image?: string | null };
    verifiedPurchase?: boolean;
}

export interface AddToCartButtonProps {
    productId: string;
    stock: number;
    isAvailable: boolean;
    // Guest cart er jonno product details
    productName: string;
    productPrice: number;
    productDiscountPrice?: number | null;
    productImages: string[];
    isPreorder?: boolean;
}

export interface CartItem {
    id: string;
    quantity: number;
    product: {
        id: string;
        name: string;
        price: number;
        discountPrice?: number | null;
        images: string[];
        stock: number;
    };
}

export interface CartData {
    id: string;
    items: CartItem[];
}

export interface RepairBooking {
    id: string;
    userId?: string | null;
    name: string;
    phone: string;
    phoneModel: string;
    problemType: string;
    description?: string | null;
    preferredDate: string;
    status: string;
    createdAt: string;
    user?: { name: string; email: string } | null;
}

export interface TradeInRequest {
    id: string;
    userId?: string | null;
    name: string;
    phone: string;
    oldModel: string;
    condition: string;
    expectedPrice: number;
    estimateMin: number;
    estimateMax: number;
    status: string;
    createdAt: string;
    user?: { name: string; email: string } | null;
}

export type ActionResponse<T = unknown> = {
    success: boolean;
    data?: T;
    message?: string;
    count?: number;
};

export interface CreateOrderPayload {
    shippingAddress: string;
    customerName?: string;
    phone: string;
    paymentMethod?: string;
    couponCode?: string;
    deliveryArea?: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
}

export interface OrderItem {
    id: string;
    productId: string;
    quantity: number;
    price: number;
    product: {
        id: string;
        name: string;
        images: string[];
        category: string;
    };
}

export interface OrderStatusHistoryEntry {
    id: string;
    orderId: string;
    fromStatus: string | null;
    toStatus: string;
    actor: string; // admin | customer | system
    actorId?: string | null;
    reason?: string | null;
    createdAt: string;
}

export interface Order {
    id: string;
    customerName: string;
    shippingAddress: string;
    phone: string;
    totalPrice: number;
    paymentMethod: string;
    orderStatus: string;
    createdAt: string;
    updatedAt: string;
    items: OrderItem[];
    statusHistory?: OrderStatusHistoryEntry[];
}
