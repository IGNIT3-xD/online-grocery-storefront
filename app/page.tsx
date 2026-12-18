'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCategories, useProducts } from '@/hooks/use-catalog';
import { CartRuleBanner } from '@/components/catalog/CartRuleBanner';
import { CatalogSearchBar } from '@/components/catalog/CatalogSearchBar';
import { CategoryChips } from '@/components/catalog/CategoryChips';
import { ProductGrid } from '@/components/catalog/ProductGrid';
import { ProductSkeleton } from '@/components/catalog/ProductSkeleton';

function useDebounced<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

function CatalogueContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [category, setCategory] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const debouncedSearch = useDebounced(searchInput.trim(), 300);

  useEffect(() => {
    const current = searchParams.get('q') ?? '';
    if (debouncedSearch === current) return;
    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSearch) params.set('q', debouncedSearch);
    else params.delete('q');
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : '/', { scroll: false });
  }, [debouncedSearch, router, searchParams]);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({
    q: debouncedSearch || undefined,
    category,
  });

  const products = productsQuery.data?.products ?? [];
  const selectedCategoryName = category
    ? categoriesQuery.data?.find((c) => c.slug === category)?.name
    : undefined;

  const heading = debouncedSearch
    ? `Results for “${debouncedSearch}”`
    : selectedCategoryName ?? 'Fresh groceries';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-4 sm:pt-6">
      <CartRuleBanner />

      <CatalogSearchBar value={searchInput} onChange={setSearchInput} />

      <CategoryChips
        categories={categoriesQuery.data ?? []}
        loading={categoriesQuery.isLoading}
        selected={category}
        onSelect={setCategory}
      />

      <div className="mt-5 mb-3 flex items-baseline justify-between">
        <h1 className="font-heading text-lg font-bold tracking-tight text-stone-900">
          {heading}
        </h1>
        {productsQuery.isSuccess && (
          <span className="text-xs font-medium text-stone-500">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      <ProductGrid
        products={products}
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        onRetry={() => productsQuery.refetch()}
        onClearFilters={() => {
          setSearchInput('');
          setCategory(undefined);
        }}
      />
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </main>
      }
    >
      <CatalogueContent />
    </Suspense>
  );
}