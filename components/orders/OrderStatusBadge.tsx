import { cn } from '@/lib/utils';

const LABELS: Record<string, string> = {
    PLACED: 'Placed',
    CONFIRMED: 'Confirmed',
    OUT_FOR_DELIVERY: 'Out for delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};

const STYLES: Record<string, string> = {
    PLACED: 'bg-amber-50 text-amber-800 border-amber-200',
    CONFIRMED: 'bg-sky-50 text-sky-800 border-sky-200',
    OUT_FOR_DELIVERY: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    DELIVERED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200',
};

export function OrderStatusBadge({ status }: { status: string }) {
    const key = status.toUpperCase();
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                STYLES[key] ?? 'border-stone-200 bg-stone-100 text-stone-700',
            )}
        >
            {LABELS[key] ?? status}
        </span>
    );
}