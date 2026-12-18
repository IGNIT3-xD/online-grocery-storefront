'use client';

import { useEffect } from 'react';
import { useCartStore } from '@/stores/cart';

export function CartHydrator() {
    useEffect(() => {
        useCartStore.persist.rehydrate();

        // Also make sure we have a guestToken even on first visit with empty storage
        const state = useCartStore.getState();
        if (!state.guestToken) {
            const token =
                typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                    ? crypto.randomUUID()
                    : `guest-${Math.random().toString(36).slice(2)}-${Date.now()}`;
            useCartStore.setState({ guestToken: token });
        }
        if (!state.hydrated) {
            useCartStore.setState({ hydrated: true });
        }
    }, []);

    return null;
}