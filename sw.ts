/// <reference lib="webworker" />
import {
    Serwist,
    CacheFirst,
    NetworkFirst,
    StaleWhileRevalidate,
    ExpirationPlugin,
    NetworkOnly,
} from 'serwist';

declare const self: ServiceWorkerGlobalScope & {
    __SW_MANIFEST: Array<{ url: string; revision: string | null }>;
};

const serwist = new Serwist({
    precacheEntries: self.__SW_MANIFEST,
    skipWaiting: true,
    clientsClaim: true,
    navigationPreload: true,
    runtimeCaching: [
        {
            matcher: ({ request }) => request.destination === 'image',
            handler: new CacheFirst({
                cacheName: 'images',
                plugins: [
                    new ExpirationPlugin({
                        maxEntries: 200,
                        maxAgeSeconds: 30 * 24 * 60 * 60,
                    }),
                ],
            }),
        },
        {
            matcher: ({ url }) => url.pathname.startsWith('/api/catalog/'),
            handler: new StaleWhileRevalidate({
                cacheName: 'catalog-api',
                plugins: [
                    new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 5 * 60 }),
                ],
            }),
        },
        {
            matcher: ({ url }) => url.pathname.startsWith('/api/slots'),
            handler: new NetworkFirst({
                cacheName: 'slots-api',
                networkTimeoutSeconds: 3,
                plugins: [
                    new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 10 * 60 }),
                ],
            }),
        },
        {
            matcher: ({ url }) =>
                url.pathname.startsWith('/api/orders') ||
                url.pathname.startsWith('/api/coupons') ||
                url.pathname.startsWith('/api/auth'),
            handler: new NetworkOnly(),
        },
        {
            matcher: ({ request }) => request.mode === 'navigate',
            handler: new NetworkFirst({
                cacheName: 'pages',
                networkTimeoutSeconds: 4,
                plugins: [
                    new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 24 * 60 * 60 }),
                ],
            }),
        },
    ],
    fallbacks: {
        entries: [
            {
                url: '/offline',
                matcher: ({ request }) => request.destination === 'document',
            },
        ],
    },
});

serwist.addEventListeners();