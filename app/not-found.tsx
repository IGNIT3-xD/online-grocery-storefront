import Link from 'next/link';
import { ArrowLeft, Compass, Search, Store } from 'lucide-react';

export default function NotFound() {
    return (
        <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-200 bg-orange-50 text-orange-600">
                <Compass className="h-8 w-8" />
            </div>

            <p className="mt-5 font-heading text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
                404 · Page not found
            </p>
            <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                We couldn&apos;t find that page
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-600">
                The link may be broken, or the product or order you&apos;re looking for
                is no longer available.
            </p>

            <div className="mt-7 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link
                    href="/"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600"
                >
                    <Store className="h-4 w-4" />
                    Browse groceries
                </Link>

                <Link
                    href="/orders"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
                >
                    <Search className="h-4 w-4 text-orange-600" />
                    My Orders
                </Link>
            </div>

            <Link
                href="/"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-800"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to shop
            </Link>
        </main>
    );
}