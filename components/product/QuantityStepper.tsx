'use client';

import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
    value: number;
    min?: number;
    max: number;
    onChange: (next: number) => void;
}

export function QuantityStepper({
    value,
    min = 1,
    max,
    onChange,
}: QuantityStepperProps) {
    return (
        <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white">
            <button
                type="button"
                onClick={() => onChange(Math.max(min, value - 1))}
                disabled={value <= min}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-40"
            >
                <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-heading text-sm font-bold text-stone-900">
                {value}
            </span>
            <button
                type="button"
                onClick={() => onChange(Math.min(max, value + 1))}
                disabled={value >= max}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-40"
            >
                <Plus className="h-4 w-4" />
            </button>
        </div>
    );
}