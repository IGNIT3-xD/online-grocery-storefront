'use client';

import { Search, X } from 'lucide-react';

interface CatalogSearchBarProps {
    value: string;
    onChange: (value: string) => void;
}

export function CatalogSearchBar({ value, onChange }: CatalogSearchBarProps) {
    return (
        <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search rice, milk, eggs, oil…"
                aria-label="Search groceries"
                className="h-11 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-10 text-sm text-stone-900 placeholder:text-stone-400 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}