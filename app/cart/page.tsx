'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/stores/cart';
import { calculatePricing } from '@/lib/rules/pricing';
import { formatTaka } from '@/lib/utils';
import { CartLineItem } from '@/components/cart/CartLineItem';
import { CouponBox } from '@/components/cart/CouponBox';
import { CartSummaryCard } from '@/components/cart/CartSummaryCard';

interface CouponState {
  code: string;
  discount: number;
  forceFreeDelivery: boolean;
  netSaving?: number;
}

export default function CartPage() {
  const hydrated = useCartStore((s) => s.hydrated);
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const setCouponCode = useCartStore((s) => s.setCouponCode);

  const [coupon, setCoupon] = useState<CouponState | null>(null);

  // Clear applied coupon if cart becomes empty
  useEffect(() => {
    if (lines.length === 0 && coupon) {
      setCoupon(null);
      setCouponCode(null);
    }
  }, [lines.length, coupon, setCouponCode]);

  const pricing = useMemo(() => {
    return calculatePricing(
      lines,
      coupon?.discount ?? 0,
      coupon?.forceFreeDelivery ?? false,
    );
  }, [lines, coupon]);

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="h-8 w-32 animate-pulse rounded bg-stone-200" />
        <div className="mt-4 space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-heading text-xl font-bold text-stone-900">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Browse fresh groceries and add items to get started.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Start shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 pb-32 pt-4 sm:pt-6">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>

        <button
          type="button"
          onClick={() => {
            clearCart();
            setCoupon(null);
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear cart
        </button>
      </div>

      <h1 className="font-heading text-xl font-bold text-stone-900">
        Your cart ({lines.reduce((sum, l) => sum + l.quantity, 0)})
      </h1>

      <div className="mt-4 space-y-3">
        {lines.map((line) => (
          <CartLineItem
            key={line.productId}
            line={line}
            onQuantityChange={setQuantity}
            onRemove={removeItem}
          />
        ))}
      </div>

      <div className="mt-5 space-y-3">
        <CouponBox
          appliedCode={coupon?.code ?? couponCode}
          lines={lines}
          onApplied={(code, result) => {
            if (!code || !result?.coupon) {
              setCoupon(null);
              setCouponCode(null);
              return;
            }
            setCoupon({
              code,
              discount: result.coupon.discount,
              forceFreeDelivery: result.coupon.forceFreeDelivery,
              netSaving:
                typeof (result as { netSaving?: number }).netSaving === 'number'
                  ? (result as { netSaving?: number }).netSaving
                  : undefined,
            });
            setCouponCode(code);
          }}
        />

        <CartSummaryCard
          subtotal={pricing.subtotal}
          discount={pricing.discount}
          discountedSubtotal={pricing.discountedSubtotal}
          deliveryFee={pricing.deliveryFee}
          total={pricing.total}
          freeDelivery={pricing.freeDelivery}
          minOrderMet={pricing.minOrderMet}
          shortfall={pricing.shortfall}
          netSaving={coupon?.netSaving}
        />
      </div>

      {/* Sticky checkout bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur supports-backdrop-filter:bg-white/90">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
              Total
            </p>
            <p className="font-heading text-lg font-bold leading-tight text-stone-900">
              {formatTaka(pricing.total)}
            </p>
          </div>

          {pricing.minOrderMet ? (
            <Link
              href="/checkout"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600 active:scale-[0.99]"
            >
              Proceed to checkout
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-12 cursor-not-allowed items-center justify-center rounded-xl bg-stone-300 px-6 text-sm font-bold text-stone-600"
            >
              Add {formatTaka(pricing.shortfall)} more
            </button>
          )}
        </div>
      </div>
    </main>
  );
}