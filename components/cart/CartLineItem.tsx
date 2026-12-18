'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatTaka } from '@/lib/utils';
import { ProductImage } from '@/components/catalog/ProductImage';
import type { CartLine } from '@/lib/types';

interface CartLineItemProps {
    line: CartLine;
    onQuantityChange: (productId: number, quantity: number) => void;
    onRemove: (productId: number) => void;
}

export function CartLineItem({
    line,
    onQuantityChange,
    onRemove,
}: CartLineItemProps) {
    return (
        <div className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3">
            <Link
                href={`/products/${line.productId}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100"
            >
                <ProductImage src={line.thumbnail} alt={line.title} />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                    <Link
                        href={`/products/${line.productId}`}
                        className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900 hover:text-orange-600"
                    >
                        {line.title}
                    </Link>
                    <button
                        type="button"
                        onClick={() => onRemove(line.productId)}
                        aria-label={`Remove ${line.title}`}
                        className="shrink-0 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
                        <button
                            type="button"
                            onClick={() => onQuantityChange(line.productId, line.quantity - 1)}
                            aria-label={`Decrease quantity of ${line.title}`}
                            className="flex h-8 w-8 items-center justify-center text-stone-700 hover:bg-stone-100"
                        >
                            <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-900">
                            {line.quantity}
                        </span>
                        <button
                            type="button"
                            onClick={() => onQuantityChange(line.productId, line.quantity + 1)}
                            aria-label={`Increase quantity of ${line.title}`}
                            className="flex h-8 w-8 items-center justify-center text-stone-700 hover:bg-stone-100"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="text-right">
                        <p className="font-heading text-sm font-semibold text-stone-900">
                            {formatTaka(line.unitPriceTaka * line.quantity)}
                        </p>
                        <p className="text-[11px] text-stone-500">
                            {formatTaka(line.unitPriceTaka)} each
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}