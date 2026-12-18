'use client';

import Link from 'next/link';
import { Check, ShoppingCart } from 'lucide-react';
import { formatTaka } from '@/lib/utils';

interface AddToCartBarProps {
    totalTaka: number;
    quantity: number;
    outOfStock: boolean;
    added: boolean;
    onAdd: () => void;
}

export function AddToCartBar({
    totalTaka,
    quantity,
    outOfStock,
    added,
    onAdd,
}: AddToCartBarProps) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur supports-backdrop-filter:bg-white/90">
            <div className="mx-auto flex max-w-4xl items-center gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                        Total ({quantity} {quantity === 1 ? 'item' : 'items'})
                    </p>
                    <p className="font-heading text-lg font-bold leading-tight text-stone-900">
                        {formatTaka(totalTaka)}
                    </p>
                </div>

                {added ? (
                    <Link
                        href="/cart"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                        <Check className="h-4 w-4" />
                        Go to cart
                    </Link>
                ) : (
                    <button
                        type="button"
                        onClick={onAdd}
                        disabled={outOfStock}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ShoppingCart className="h-4 w-4" />
                        {outOfStock ? 'Out of stock' : 'Add to cart'}
                    </button>
                )}
            </div>
        </div>
    );
}