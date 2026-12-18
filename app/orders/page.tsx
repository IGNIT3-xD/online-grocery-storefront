'use client';

import Link from 'next/link';
import { ArrowLeft, Package, RefreshCw } from 'lucide-react';
import { useMyOrders } from '@/hooks/use-orders';
import { OrderCard } from '@/components/orders/OrderCard';

export default function MyOrdersPage() {
    const { data, isLoading, isError, refetch } = useMyOrders();
    const orders = data?.orders ?? [];

    return (
        <main className="mx-auto max-w-2xl px-4 pb-24 pt-4 sm:pt-6">
            <div className="mb-4 flex items-center justify-between">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Continue shopping
                </Link>
            </div>

            <h1 className="font-heading text-xl font-bold text-stone-900">My Orders</h1>

            {isLoading && (
                <div className="mt-4 space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-32 animate-pulse rounded-xl border border-stone-200 bg-white"
                        />
                    ))}
                </div>
            )}

            {isError && !isLoading && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-800">
                    Couldn&apos;t load your orders.{' '}
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="inline-flex items-center gap-1 font-semibold underline"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry
                    </button>
                </div>
            )}

            {!isLoading && !isError && orders.length === 0 && (
                <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-stone-300 bg-white px-4 py-14 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                        <Package className="h-7 w-7" />
                    </div>
                    <p className="mt-3 font-heading text-base font-semibold text-stone-900">
                        No orders yet
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-stone-500">
                        When you place an order, it will appear here.
                    </p>
                    <Link
                        href="/"
                        className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
                    >
                        Start shopping
                    </Link>
                </div>
            )}

            {!isLoading && !isError && orders.length > 0 && (
                <div className="mt-4 space-y-3">
                    {orders.map((order) => (
                        <OrderCard key={order.id} order={order} />
                    ))}
                </div>
            )}
        </main>
    );
}