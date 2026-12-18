import Link from 'next/link';
import { WifiOff, Store } from 'lucide-react';

export const metadata = {
  title: 'Offline — DhakaGrocery',
};

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
        <WifiOff className="h-8 w-8" />
      </div>
      <h1 className="mt-5 font-heading text-2xl font-bold text-stone-900">
        You&apos;re offline
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        Check your internet connection. Your cart is saved on this device and
        will be waiting when you&apos;re back online.
      </p>
      <div className="mt-6 flex w-full flex-col gap-2">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white hover:bg-orange-600"
        >
          <Store className="h-4 w-4" />
          Try shop again
        </Link>
      </div>
    </main>
  );
}