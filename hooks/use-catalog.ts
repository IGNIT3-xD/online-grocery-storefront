'use client';

import { useQuery } from '@tanstack/react-query';
import type { CategoryDto, ProductDto } from '@/lib/catalog/types';

async function getJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json() as Promise<T>;
}

export function useCategories() {
    return useQuery({
        queryKey: ['catalog', 'categories'],
        queryFn: () =>
            getJson<{ categories: CategoryDto[] }>('/api/catalog/categories').then(
                (r) => r.categories,
            ),
        staleTime: 60 * 60 * 1000,
    });
}

export function useProducts(params: { q?: string; category?: string }) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category) qs.set('category', params.category);
    qs.set('limit', '50');

    return useQuery({
        queryKey: ['catalog', 'products', params.q ?? '', params.category ?? ''],
        queryFn: () =>
            getJson<{ products: ProductDto[]; total: number }>(
                `/api/catalog/products?${qs.toString()}`,
            ),
        staleTime: 5 * 60 * 1000,
        placeholderData: (prev) => prev,
    });
}

export function useProduct(id: number) {
    return useQuery({
        queryKey: ['catalog', 'product', id],
        queryFn: () =>
            getJson<{ product: ProductDto }>(`/api/catalog/products/${id}`).then(
                (r) => r.product,
            ),
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 5 * 60 * 1000,
    });
}