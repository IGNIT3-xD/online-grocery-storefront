// components/catalog/CartRuleBanner.tsx
'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Truck } from 'lucide-react';
import { useCartStore } from '@/stores/cart';
import { formatTaka } from '@/lib/utils';
import {
    DELIVERY_FEE_TAKA,
    FREE_DELIVERY_THRESHOLD_TAKA,
    MIN_ORDER_TAKA,
} from '@/lib/constants';

export function CartRuleBanner() {
    const hydrated = useCartStore((s) => s.hydrated);
    const lines = useCartStore((s) => s.lines);

    const subtotal = useMemo(
        () => lines.reduce((sum, l) => sum + l.unitPriceTaka * l.quantity, 0),
        [lines],
    );

    if (!hydrated || lines.length === 0) return null;

    const meetsMin = subtotal >= MIN_ORDER_TAKA;
    const meetsFree = subtotal >= FREE_DELIVERY_THRESHOLD_TAKA;
    const toFree = Math.max(0, FREE_DELIVERY_THRESHOLD_TAKA - subtotal);
    const toMin = Math.max(0, MIN_ORDER_TAKA - subtotal);
    const pct = Math.min(
        100,
        Math.round((subtotal / FREE_DELIVERY_THRESHOLD_TAKA) * 100),
    );

    return (
        <div className="mb-4 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-stone-800">
                    <Truck className="h-4 w-4 text-orange-500" />
                    {meetsFree ? (
                        <span className="text-emerald-700">
                            You unlocked <strong>free delivery</strong>!
                        </span>
                    ) : meetsMin ? (
                        <span>
                            Add <strong>{formatTaka(toFree)}</strong> more for free delivery
                        </span>
                    ) : (
                        <span>
                            Add <strong>{formatTaka(toMin)}</strong> more to reach{' '}
                            {formatTaka(MIN_ORDER_TAKA)} min
                        </span>
                    )}
                </span>
                <Link
                    href="/cart"
                    className="shrink-0 text-xs font-semibold text-orange-600 hover:underline"
                >
                    View cart
                </Link>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                <div
                    className={`h-full rounded-full transition-all duration-300 ${meetsFree ? 'bg-emerald-600' : 'bg-orange-500'
                        }`}
                    style={{ width: `${pct}%` }}
                />
            </div>

            {!meetsFree && (
                <p className="mt-1.5 text-[11px] text-stone-500">
                    Otherwise delivery is {formatTaka(DELIVERY_FEE_TAKA)}. Free over{' '}
                    {formatTaka(FREE_DELIVERY_THRESHOLD_TAKA)}.
                </p>
            )}
        </div>
    );
}