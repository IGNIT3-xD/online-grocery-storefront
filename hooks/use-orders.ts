'use client';

import { useQuery } from '@tanstack/react-query';
import { useCartStore } from '@/stores/cart';

export interface OrderAddress {
    area: string;
    street: string;
    note?: string;
}

export interface OrderItem {
    productId: number;
    title: string;
    unitPriceTaka: number;
    quantity: number;
    lineTotal: number;
}

export interface OrderRecord {
    id: string;
    userId: number | null;
    phone: string;
    address: OrderAddress;
    slotStart: string;
    slotEnd: string;
    items: OrderItem[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    couponCode: string | null;
    status: string;
    createdAt: string;
}

interface SessionResponse {
    user: { id: number } | null;
}

async function fetchSession(): Promise<SessionResponse> {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return { user: null };
    return res.json();
}

async function fetchMyOrders(): Promise<{ orders: OrderRecord[]; mode: 'user' | 'guest' }> {
    const session = await fetchSession();

    if (session.user) {
        const res = await fetch('/api/orders');
        if (!res.ok) throw new Error('Failed to load orders');
        return res.json();
    }

    const guestToken = useCartStore.getState().guestToken;
    if (!guestToken) {
        return { orders: [], mode: 'guest' };
    }

    const res = await fetch(
        `/api/orders?guestToken=${encodeURIComponent(guestToken)}`,
    );
    if (!res.ok) throw new Error('Failed to load orders');
    return res.json();
}

export function useMyOrders() {
    return useQuery({
        queryKey: ['orders', 'mine'],
        queryFn: fetchMyOrders,
        staleTime: 30 * 1000,
    });
}

export function useOrderById(id: string | null) {
    const guestToken = useCartStore((s) => s.guestToken);

    return useQuery({
        queryKey: ['orders', 'detail', id],
        enabled: !!id,
        queryFn: async () => {
            const res = await fetch(
                `/api/orders/${id}?guestToken=${encodeURIComponent(guestToken)}`,
            );
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error ?? 'Failed to load order');
            }
            return data.order as OrderRecord;
        },
        staleTime: 30 * 1000,
    });
}