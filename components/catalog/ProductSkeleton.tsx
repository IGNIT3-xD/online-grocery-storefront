export function ProductSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="aspect-square w-full bg-stone-200" />
            <div className="p-3">
                <div className="h-4 w-4/5 rounded bg-stone-200" />
                <div className="mt-1.5 h-4 w-3/5 rounded bg-stone-200" />
                <div className="mt-3 flex items-center justify-between">
                    <div className="h-5 w-16 rounded bg-stone-200" />
                    <div className="h-8 w-14 rounded-lg bg-stone-200" />
                </div>
            </div>
        </div>
    );
}