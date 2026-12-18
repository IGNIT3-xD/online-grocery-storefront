'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, MapPin, Phone, RefreshCw, Tag } from 'lucide-react';
import { useOrderById } from '@/hooks/use-orders';
import { formatTaka } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';

function formatSlotRange(startIso: string, endIso: string): string {
    const fmtDay = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        weekday: 'long',
        day: 'numeric',
        month: 'short',
    });
    const fmtTime = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
    return `${fmtDay.format(new Date(startIso))} · ${fmtTime.format(
        new Date(startIso),
    )} – ${fmtTime.format(new Date(endIso))}`;
}

function OrderDetailContent() {
    const params = useParams<{ id: string }>();
    const searchParams = useSearchParams();
    const isNew = searchParams.get('new') === '1';
    const id = params.id;

    const { data: order, isLoading, isError, refetch } = useOrderById(id);

    if (isLoading) {
        return (
            <main className="mx-auto max-w-2xl px-4 py-6">
                <div className="h-36 animate-pulse rounded-xl border border-stone-200 bg-white" />
                <div className="mt-4 h-48 animate-pulse rounded-xl border border-stone-200 bg-white" />
            </main>
        );
    }

    if (isError || !order) {
        return (
            <main className="mx-auto max-w-2xl px-4 py-10 text-center">
                <p className="font-heading text-lg font-bold text-stone-900">
                    Order not found
                </p>
                <p className="mt-1 text-sm text-stone-500">
                    We couldn&apos;t load this order. It may belong to another account.
                </p>
                <div className="mt-5 flex justify-center gap-2">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry
                    </button>
                    <Link
                        href="/orders"
                        className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                    >
                        My Orders
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-2xl px-4 pb-24 pt-4 sm:pt-6">
            <Link
                href="/orders"
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to orders
            </Link>

            {isNew && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                        <p className="font-heading text-sm font-bold text-emerald-900">
                            Order placed successfully!
                        </p>
                        <p className="mt-0.5 text-xs text-emerald-800">
                            We&apos;ve received your order. Pay cash on delivery.
                        </p>
                    </div>
                </div>
            )}

            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="text-[11px] font-medium text-stone-500">
                            Order #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <h1 className="mt-0.5 font-heading text-lg font-bold text-stone-900">
                            {formatTaka(order.total)}
                        </h1>
                    </div>
                    <OrderStatusBadge status={order.status} />
                </div>

                <div className="mt-3 space-y-2 border-t border-stone-100 pt-3 text-xs text-stone-700">
                    <div className="flex items-start gap-2">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                        <span>{formatSlotRange(order.slotStart, order.slotEnd)}</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                        <span>
                            {order.address.street}, {order.address.area}
                            {order.address.note ? ` · ${order.address.note}` : ''}
                        </span>
                    </div>
                    <div className="flex items-start gap-2">
                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                        <span>{order.phone}</span>
                    </div>
                </div>
            </div>

            {/* Items */}
            <div className="mt-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-stone-800">
                    Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
                </h2>
                <ul className="mt-3 divide-y divide-stone-100">
                    {order.items.map((item) => (
                        <li
                            key={item.productId}
                            className="flex items-center justify-between gap-2 py-2.5 text-sm"
                        >
                            <div className="min-w-0">
                                <p className="line-clamp-1 font-medium text-stone-900">
                                    {item.title}
                                </p>
                                <p className="text-[11px] text-stone-500">
                                    {item.quantity} × {formatTaka(item.unitPriceTaka)}
                                </p>
                            </div>
                            <span className="shrink-0 font-heading text-sm font-bold text-stone-900">
                                {formatTaka(item.lineTotal)}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Totals */}
            <div className="mt-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <dl className="space-y-2 text-sm">
                    <div className="flex justify-between text-stone-600">
                        <dt>Subtotal</dt>
                        <dd className="font-medium text-stone-900">
                            {formatTaka(order.subtotal)}
                        </dd>
                    </div>
                    {order.discount > 0 && (
                        <div className="flex justify-between text-emerald-700">
                            <dt className="inline-flex items-center gap-1">
                                <Tag className="h-3.5 w-3.5" />
                                Coupon {order.couponCode ? `(${order.couponCode})` : ''}
                            </dt>
                            <dd className="font-semibold">−{formatTaka(order.discount)}</dd>
                        </div>
                    )}
                    <div className="flex justify-between text-stone-600">
                        <dt>Delivery fee</dt>
                        <dd className="font-medium text-stone-900">
                            {order.deliveryFee === 0 ? (
                                <span className="text-emerald-700">Free</span>
                            ) : (
                                formatTaka(order.deliveryFee)
                            )}
                        </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-stone-200 pt-2.5">
                        <dt className="font-heading text-base font-bold text-stone-900">
                            Total
                        </dt>
                        <dd className="font-heading text-xl font-extrabold text-stone-900">
                            {formatTaka(order.total)}
                        </dd>
                    </div>
                </dl>
                <p className="mt-3 text-[11px] text-stone-500">
                    Payment: Cash on delivery
                </p>
            </div>
        </main>
    );
}

export default function OrderDetailPage() {
    return (
        <Suspense
            fallback={
                <main className="mx-auto max-w-2xl px-4 py-6">
                    <div className="h-36 animate-pulse rounded-xl border border-stone-200 bg-white" />
                    <div className="mt-4 h-48 animate-pulse rounded-xl border border-stone-200 bg-white" />
                </main>
            }
        >
            <OrderDetailContent />
        </Suspense>
    );
}