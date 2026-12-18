export function ProductDetailSkeleton() {
    return (
        <div className="animate-pulse">
            <div className="aspect-square w-full rounded-2xl bg-stone-200 sm:aspect-4/3" />
            <div className="mt-4 h-4 w-24 rounded bg-stone-200" />
            <div className="mt-2 h-7 w-4/5 rounded bg-stone-200" />
            <div className="mt-3 h-8 w-32 rounded bg-stone-200" />
            <div className="mt-4 h-16 w-full rounded-xl bg-stone-200" />
        </div>
    );
}