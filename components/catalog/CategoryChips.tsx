'use client';

import type { CategoryDto } from '@/lib/catalog/types';

interface CategoryChipsProps {
    categories: CategoryDto[];
    loading?: boolean;
    selected?: string;
    onSelect: (slug: string | undefined) => void;
}

export function CategoryChips({
    categories,
    loading,
    selected,
    onSelect,
}: CategoryChipsProps) {
    return (
        <div className="mt-3.5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
            <button
                type="button"
                onClick={() => onSelect(undefined)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${!selected
                        ? 'bg-orange-500 text-white'
                        : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
            >
                All items
            </button>

            {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-8 w-24 shrink-0 animate-pulse rounded-full bg-stone-200"
                    />
                ))}

            {categories.map((c) => {
                const active = selected === c.slug;
                return (
                    <button
                        key={c.slug}
                        type="button"
                        onClick={() => onSelect(active ? undefined : c.slug)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${active
                                ? 'bg-orange-500 text-white'
                                : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                            }`}
                    >
                        {c.name}
                    </button>
                );
            })}
        </div>
    );
}