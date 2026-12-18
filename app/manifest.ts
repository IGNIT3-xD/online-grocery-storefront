import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'DhakaGrocery — Online Grocery Delivery',
        short_name: 'DhakaGrocery',
        description:
            'Fresh groceries delivered across Dhaka in 2-hour slots. Minimum order ৳500, free delivery over ৳1,500.',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#fafaf9',
        theme_color: '#f97316',
        categories: ['shopping', 'food'],
        icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            {
                src: '/icons/maskable-512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
            },
        ],
    };
}