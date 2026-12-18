'use client';

import { formatTaka } from '@/lib/utils';
import type { PricingResult } from '@/lib/types';

interface CheckoutSummaryProps {
    pricing: PricingResult;
    itemCount: number;
    couponCode: string | null;
}

export function CheckoutSummary({
    pricing,
    itemCount,
    couponCode,
}: CheckoutSummaryProps) {
    return (
        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-stone-800">
                Order summary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-stone-900">
                        {formatTaka(pricing.subtotal)}
                    </dd>
                </div>
                {pricing.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                        <dt>
                            Coupon {couponCode ? `(${couponCode})` : ''}
                        </dt>
                        <dd className="font-semibold">−{formatTaka(pricing.discount)}</dd>
                    </div>
                )}
                <div className="flex justify-between text-stone-600">
                    <dt>Delivery</dt>
                    <dd className="font-medium text-stone-900">
                        {pricing.freeDelivery ? (
                            <span className="text-emerald-700">Free</span>
                        ) : (
                            formatTaka(pricing.deliveryFee)
                        )}
                    </dd>
                </div>
                <div className="border-t border-stone-200 pt-2.5 flex items-baseline justify-between">
                    <dt className="font-heading text-base font-bold text-stone-900">Total</dt>
                    <dd className="font-heading text-xl font-extrabold text-stone-900">
                        {formatTaka(pricing.total)}
                    </dd>
                </div>
            </dl>
        </section>
    );
}