// components/catalog/ProductCard.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { useCartStore } from '@/stores/cart';
import { formatTaka } from '@/lib/utils';
import type { ProductDto } from '@/lib/catalog/types';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: ProductDto }) {
    const addItem = useCartStore((s) => s.addItem);
    const [added, setAdded] = useState(false);
    const outOfStock = product.stock <= 0;

    const handleAdd = () => {
        if (outOfStock) return;
        addItem({
            productId: product.id,
            title: product.title,
            unitPriceTaka: product.priceTaka,
            thumbnail: product.thumbnail,
        });
        setAdded(true);
        window.setTimeout(() => setAdded(false), 900);
    };

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <Link
                href={`/products/${product.id}`}
                className="relative block aspect-square w-full overflow-hidden bg-stone-100"
            >
                <ProductImage src={product.thumbnail} alt={product.title} />
                {product.stock > 0 && product.stock <= 5 && (
                    <span className="absolute left-2 top-2 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-950">
                        Only {product.stock} left
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/75 text-xs font-bold uppercase tracking-wider text-stone-700">
                        Out of stock
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-3">
                <Link
                    href={`/products/${product.id}`}
                    className="line-clamp-2 min-h-10 text-sm font-medium leading-snug text-stone-900 hover:text-amber-700"
                >
                    {product.title}
                </Link>

                <div className="mt-3 flex items-end justify-between gap-2">
                    <div>
                        <p className="font-heading text-base font-bold text-stone-900">
                            {formatTaka(product.priceTaka)}
                        </p>
                        {product.stock > 5 && (
                            <p className="text-[11px] text-stone-500">In stock</p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleAdd}
                        disabled={outOfStock}
                        aria-label={`Add ${product.title} to cart`}
                        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${added
                            ? 'bg-emerald-600 text-white'
                            : 'bg-orange-500 text-white hover:bg-orange-600'
                            }`}
                    >
                        {added ? (
                            <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                            </>
                        ) : (
                            <>
                                <Plus className="h-3.5 w-3.5" />
                                Add
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}