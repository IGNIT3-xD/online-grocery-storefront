import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine } from '@/lib/types';

export interface CartState {
    lines: CartLine[];
    couponCode: string | null;
    guestToken: string;
    hydrated: boolean;

    // Actions
    addItem: (item: Omit<CartLine, 'quantity'>, qty?: number) => void;
    setQuantity: (productId: number, quantity: number) => void;
    removeItem: (productId: number) => void;
    clearCart: () => void;
    setCouponCode: (code: string | null) => void;
    setHydrated: (v: boolean) => void;

    // Selectors
    totalCount: () => number;
    subtotalTaka: () => number;
}

function generateGuestToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `guest-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            lines: [],
            couponCode: null,
            guestToken: '',
            hydrated: false,

            addItem: (item, qty = 1) => {
                set((state) => {
                    const existing = state.lines.find((l) => l.productId === item.productId);
                    if (existing) {
                        return {
                            lines: state.lines.map((l) =>
                                l.productId === item.productId
                                    ? { ...l, quantity: l.quantity + qty }
                                    : l,
                            ),
                        };
                    }
                    return {
                        lines: [...state.lines, { ...item, quantity: qty }],
                    };
                });
            },

            setQuantity: (productId, quantity) => {
                set((state) => {
                    if (quantity <= 0) {
                        return { lines: state.lines.filter((l) => l.productId !== productId) };
                    }
                    return {
                        lines: state.lines.map((l) =>
                            l.productId === productId ? { ...l, quantity } : l,
                        ),
                    };
                });
            },

            removeItem: (productId) => {
                set((state) => ({
                    lines: state.lines.filter((l) => l.productId !== productId),
                }));
            },

            clearCart: () => set({ lines: [], couponCode: null }),

            setCouponCode: (code) => set({ couponCode: code }),

            setHydrated: (v) => set({ hydrated: v }),

            totalCount: () =>
                get().lines.reduce((sum, l) => sum + l.quantity, 0),

            subtotalTaka: () =>
                get().lines.reduce((sum, l) => sum + l.unitPriceTaka * l.quantity, 0),
        }),
        {
            name: 'dhaka-grocery-cart',
            storage: createJSONStorage(() => localStorage),
            // Only persist data, not actions or transient flags
            partialize: (state) => ({
                lines: state.lines,
                couponCode: state.couponCode,
                guestToken: state.guestToken,
            }),
            // Prevent Next.js hydration mismatch: we call rehydrate() manually on client
            skipHydration: true,
            onRehydrateStorage: () => (state) => {
                if (!state) return;
                // Ensure guestToken exists after rehydration
                if (!state.guestToken) {
                    useCartStore.setState({ guestToken: generateGuestToken() });
                }
                useCartStore.setState({ hydrated: true });
            },
        },
    ),
);