'use client';

import { useState } from 'react';
import { Check, Loader2, Tag, X } from 'lucide-react';
import type { CartLine } from '@/lib/types';

interface CouponResult {
    valid: boolean;
    reason?: string;
    code?: string;
    coupon?: {
        code: string;
        discount: number;
        forceFreeDelivery: boolean;
    };
}

interface CouponBoxProps {
    appliedCode: string | null;
    lines: CartLine[];
    onApplied: (code: string | null, result?: CouponResult) => void;
}

export function CouponBox({ appliedCode, lines, onApplied }: CouponBoxProps) {
    const [open, setOpen] = useState(!!appliedCode);
    const [input, setInput] = useState(appliedCode ?? '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const apply = async () => {
        const code = input.trim().toUpperCase();
        if (!code) return;
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, lines }),
            });
            const data = (await res.json()) as CouponResult;

            if (!res.ok || !data.valid) {
                setError(data.reason ?? 'Coupon could not be applied');
                onApplied(null);
                return;
            }

            onApplied(code, data);
            setOpen(false);
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const remove = () => {
        setInput('');
        setError(null);
        onApplied(null);
    };

    if (appliedCode) {
        return (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                    <Check className="h-4 w-4" />
                    Coupon <strong>{appliedCode}</strong> applied
                </span>
                <button
                    type="button"
                    onClick={remove}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                    <X className="h-3.5 w-3.5" />
                    Remove
                </button>
            </div>
        );
    }

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex w-full items-center justify-between rounded-xl border border-dashed border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-700 hover:border-orange-400 hover:bg-orange-50/40"
            >
                <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-orange-500" />
                    Have a coupon?
                </span>
                <span className="text-orange-600">Apply</span>
            </button>
        );
    }

    return (
        <div className="rounded-xl border border-stone-200 bg-white p-3">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value.toUpperCase())}
                    placeholder="e.g. WELCOME100"
                    className="h-10 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-medium uppercase tracking-wide text-stone-900 placeholder:normal-case placeholder:tracking-normal focus:border-orange-500 focus:bg-white focus:outline-none"
                />
                <button
                    type="button"
                    onClick={apply}
                    disabled={loading || !input.trim()}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-orange-500 px-4 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                </button>
            </div>
            {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}