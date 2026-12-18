'use client';

import Link from 'next/link';
import { ChevronRight, Clock, ShoppingBag } from 'lucide-react';
import { formatTaka } from '@/lib/utils';
import type { OrderRecord } from '@/hooks/use-orders';
import { OrderStatusBadge } from './OrderStatusBadge';

function formatSlotRange(startIso: string, endIso: string): string {
    const fmtDay = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        weekday: 'short',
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

export function OrderCard({ order }: { order: OrderRecord }) {
    const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
    const firstTitle = order.items[0]?.title ?? 'Order';
    const extraCount = order.items.length - 1;

    return (
        <Link
            href={`/orders/${order.id}`}
            className="block rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
        >
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-[11px] font-medium text-stone-500">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                        <OrderStatusBadge status={order.status} />
                    </div>
                </div>
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-stone-400" />
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-stone-600">
                <Clock className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                <span>{formatSlotRange(order.slotStart, order.slotEnd)}</span>
            </div>

            <div className="mt-2 flex items-center gap-2 text-xs text-stone-600">
                <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                <span className="line-clamp-1">
                    {firstTitle}
                    {extraCount > 0 ? ` + ${extraCount} more` : ''} ({itemCount}{' '}
                    {itemCount === 1 ? 'item' : 'items'})
                </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                <span className="text-[11px] text-stone-500">
                    {new Intl.DateTimeFormat('en-GB', {
                        timeZone: 'Asia/Dhaka',
                        day: 'numeric',
                        month: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                    }).format(new Date(order.createdAt))}
                </span>
                <span className="font-heading text-base font-bold text-stone-900">
                    {formatTaka(order.total)}
                </span>
            </div>
        </Link>
    );
}