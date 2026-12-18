'use client';

import { useMemo } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import type { SlotDto } from '@/lib/types';

interface SlotPickerProps {
    slots: SlotDto[];
    isLoading: boolean;
    isError: boolean;
    selectedStart: string | null;
    onSelect: (slot: SlotDto) => void;
    onRefresh: () => void;
    errorMessage?: string | null;
}

function formatDhakaTime(iso: string): string {
    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(new Date(iso));
}

function formatDhakaDay(iso: string): string {
    const d = new Date(iso);
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 3600_000);
    const dateStr = (dt: Date) =>
        new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(dt);
    if (dateStr(d) === dateStr(today)) return 'Today';
    if (dateStr(d) === dateStr(tomorrow)) return 'Tomorrow';
    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    }).format(d);
}

export function SlotPicker({
    slots,
    isLoading,
    isError,
    selectedStart,
    onSelect,
    onRefresh,
    errorMessage,
}: SlotPickerProps) {
    const grouped = useMemo(() => {
        const map = new Map<string, SlotDto[]>();
        for (const s of slots) {
            const day = formatDhakaDay(s.slotStart);
            const arr = map.get(day) ?? [];
            arr.push(s);
            map.set(day, arr);
        }
        return Array.from(map.entries());
    }, [slots]);

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wide text-stone-800">
                    <Clock className="h-4 w-4 text-orange-500" />
                    Delivery slot
                </h2>
                <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-stone-800"
                >
                    <RefreshCw className="h-3 w-3" />
                    Refresh
                </button>
            </div>

            {errorMessage && (
                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                    {errorMessage}
                </p>
            )}

            {isLoading && (
                <div className="mt-3 space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-10 w-full animate-pulse rounded-lg bg-stone-100"
                        />
                    ))}
                </div>
            )}

            {isError && !isLoading && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    Couldn&apos;t load slots.{' '}
                    <button
                        type="button"
                        onClick={onRefresh}
                        className="font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!isLoading && !isError && slots.length === 0 && (
                <p className="mt-3 text-xs text-stone-500">
                    No delivery slots available right now. Please check back shortly.
                </p>
            )}

            {!isLoading && !isError && slots.length > 0 && (
                <div className="mt-3 space-y-3">
                    {grouped.map(([day, daySlots]) => (
                        <div key={day}>
                            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                                {day}
                            </p>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {daySlots.map((slot) => {
                                    const selected = selectedStart === slot.slotStart;
                                    const disabled = slot.full;
                                    return (
                                        <button
                                            key={slot.slotStart}
                                            type="button"
                                            disabled={disabled}
                                            onClick={() => onSelect(slot)}
                                            className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${selected
                                                    ? 'border-orange-500 bg-orange-50 text-orange-900 ring-1 ring-orange-500'
                                                    : disabled
                                                        ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400'
                                                        : 'border-stone-200 bg-white text-stone-800 hover:border-orange-400 hover:bg-orange-50/40'
                                                }`}
                                        >
                                            <span className="block font-semibold">
                                                {formatDhakaTime(slot.slotStart)} –{' '}
                                                {formatDhakaTime(slot.slotEnd)}
                                            </span>
                                            <span className="mt-0.5 block text-[10px] text-stone-500">
                                                {disabled ? 'Full' : `${slot.remaining} left`}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}