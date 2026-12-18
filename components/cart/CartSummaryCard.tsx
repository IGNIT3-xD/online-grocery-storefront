'use client';

import { formatTaka } from '@/lib/utils';
import {
    DELIVERY_FEE_TAKA,
    FREE_DELIVERY_THRESHOLD_TAKA,
    MIN_ORDER_TAKA,
} from '@/lib/constants';

interface CartSummaryCardProps {
    subtotal: number;
    discount: number;
    discountedSubtotal: number;
    deliveryFee: number;
    total: number;
    freeDelivery: boolean;
    minOrderMet: boolean;
    shortfall: number;
    netSaving?: number;
}

export function CartSummaryCard({
    subtotal,
    discount,
    discountedSubtotal,
    deliveryFee,
    total,
    freeDelivery,
    minOrderMet,
    shortfall,
    netSaving,
}: CartSummaryCardProps) {
    return (
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-stone-700">
                Order summary
            </h2>

            <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-stone-900">{formatTaka(subtotal)}</dd>
                </div>

                {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                        <dt>Coupon discount</dt>
                        <dd className="font-semibold">−{formatTaka(discount)}</dd>
                    </div>
                )}

                <div className="flex justify-between text-stone-600">
                    <dt>Delivery fee</dt>
                    <dd className="font-medium text-stone-900">
                        {freeDelivery ? (
                            <span className="text-emerald-700">Free</span>
                        ) : (
                            formatTaka(deliveryFee)
                        )}
                    </dd>
                </div>

                <div className="border-t border-stone-200 pt-2.5">
                    <div className="flex items-baseline justify-between">
                        <dt className="font-heading text-base font-bold text-stone-900">
                            Total
                        </dt>
                        <dd className="font-heading text-xl font-extrabold text-stone-900">
                            {formatTaka(total)}
                        </dd>
                    </div>
                </div>
            </dl>

            {discount > 0 && netSaving != null && (
                <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                    Net saving after delivery fee: <strong>{formatTaka(netSaving)}</strong>
                </p>
            )}

            {!minOrderMet && (
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                    Add <strong>{formatTaka(shortfall)}</strong> more to meet the{' '}
                    {formatTaka(MIN_ORDER_TAKA)} minimum order.
                </p>
            )}

            {!freeDelivery && discountedSubtotal < FREE_DELIVERY_THRESHOLD_TAKA && (
                <p className="mt-2 text-[11px] text-stone-500">
                    Add{' '}
                    <strong>
                        {formatTaka(FREE_DELIVERY_THRESHOLD_TAKA - discountedSubtotal)}
                    </strong>{' '}
                    more for free delivery (otherwise {formatTaka(DELIVERY_FEE_TAKA)}).
                </p>
            )}
        </div>
    );
}