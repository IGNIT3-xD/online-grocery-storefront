'use client';

import { RefreshCw, ShoppingBag } from 'lucide-react';
import type { ProductDto } from '@/lib/catalog/types';
import { ProductCard } from './ProductCard';
import { ProductSkeleton } from './ProductSkeleton';

interface ProductGridProps {
    products: ProductDto[];
    isLoading: boolean;
    isError: boolean;
    onRetry: () => void;
    onClearFilters: () => void;
}

export function ProductGrid({
    products,
    isLoading,
    isError,
    onRetry,
    onClearFilters,
}: ProductGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <ProductSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-10 text-center">
                <p className="text-sm font-medium text-red-800">
                    Couldn&apos;t load products.
                </p>
                <p className="mt-1 text-xs text-red-600">
                    Check your connection and try again.
                </p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                </button>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-stone-300 bg-white px-4 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                    <ShoppingBag className="h-6 w-6" />
                </div>
                <p className="mt-3 font-heading text-base font-semibold text-stone-900">
                    No products found
                </p>
                <p className="mt-1 max-w-xs text-xs text-stone-500">
                    Try a different search term or clear the category filter.
                </p>
                <button
                    type="button"
                    onClick={onClearFilters}
                    className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                    Clear filters
                </button>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
                <ProductCard key={p.id} product={p} />
            ))}
        </div>
    );
}