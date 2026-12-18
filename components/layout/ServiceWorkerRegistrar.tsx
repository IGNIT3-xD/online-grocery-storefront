'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegistrar() {
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production') return;
        if (!('serviceWorker' in navigator)) return;

        navigator.serviceWorker
            .register('/serwist/sw.js')
            .catch((err) => console.error('SW registration failed:', err));
    }, []);

    return null;
}