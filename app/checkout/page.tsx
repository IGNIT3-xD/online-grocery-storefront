'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, Loader2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/stores/cart';
import { useSlots } from '@/hooks/use-slots';
import { calculatePricing } from '@/lib/rules/pricing';
import { formatTaka } from '@/lib/utils';
import { AddressForm, type AddressFormValue } from '@/components/checkout/AddressForm';
import { SlotPicker } from '@/components/checkout/SlotPicker';
import { CheckoutSummary } from '@/components/checkout/CheckoutSummary';
import type { SlotDto } from '@/lib/types';

interface SessionResponse {
  user: {
    id: number;
    firstName: string;
    lastName: string;
    phone?: string;
    address?: { area: string; street: string };
  } | null;
}

interface CouponState {
  code: string;
  discount: number;
  forceFreeDelivery: boolean;
}

function generateIdempotencyKey(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useCartStore((s) => s.hydrated);
  const lines = useCartStore((s) => s.lines);
  const guestToken = useCartStore((s) => s.guestToken);
  const couponCode = useCartStore((s) => s.couponCode);

  const [address, setAddress] = useState<AddressFormValue>({
    phone: '',
    area: '',
    street: '',
    note: '',
  });
  const [coupon, setCoupon] = useState<CouponState | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SlotDto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);

  // Idempotency key is created once on mount (client-only) and reused on retry
  const idemKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!idemKeyRef.current) {
      idemKeyRef.current = generateIdempotencyKey();
    }
  }, []);

  // Load session user to prefill address/phone
  const { data: sessionData } = useQuery<SessionResponse>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) return { user: null };
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    const u = sessionData?.user;
    if (!u) return;
    setAddress((prev) => ({
      phone: prev.phone || u.phone || '',
      area: prev.area || u.address?.area || '',
      street: prev.street || u.address?.street || '',
      note: prev.note,
    }));
  }, [sessionData?.user]);

  // Re-validate stored coupon against current cart on mount
  useEffect(() => {
    if (!hydrated || !couponCode || lines.length === 0) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: couponCode, lines }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.valid && data.coupon) {
          setCoupon({
            code: couponCode,
            discount: data.coupon.discount,
            forceFreeDelivery: data.coupon.forceFreeDelivery,
          });
        } else {
          setCoupon(null);
        }
      } catch {
        // Keep local pricing fallback
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, couponCode, lines]);

  const {
    data: slotsData,
    isLoading: slotsLoading,
    isError: slotsError,
    refetch: refetchSlots,
  } = useSlots();

  const availableSlots = useMemo(
    () => (slotsData?.slots ?? []).filter((s) => !s.full),
    [slotsData],
  );

  // Auto-select earliest slot if none selected
  useEffect(() => {
    if (!selectedSlot && availableSlots.length > 0) {
      setSelectedSlot(availableSlots[0]);
    }
  }, [availableSlots, selectedSlot]);

  // If the selected slot is no longer available after refresh, clear it
  useEffect(() => {
    if (!selectedSlot || !slotsData) return;
    const stillExists = slotsData.slots.some(
      (s) => s.slotStart === selectedSlot.slotStart && !s.full,
    );
    if (!stillExists) {
      setSelectedSlot(null);
      setSlotError('Your selected slot just filled up. Please pick another.');
    }
  }, [slotsData, selectedSlot]);

  const pricing = useMemo(
    () =>
      calculatePricing(
        lines,
        coupon?.discount ?? 0,
        coupon?.forceFreeDelivery ?? false,
      ),
    [lines, coupon],
  );

  const itemCount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines],
  );

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="h-8 w-40 animate-pulse rounded bg-stone-200" />
        <div className="mt-4 h-48 animate-pulse rounded-xl border border-stone-200 bg-white" />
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
          Nothing to check out
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Your cart is empty. Add groceries before checking out.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </Link>
      </main>
    );
  }

  const handlePlaceOrder = async () => {
    setSubmitError(null);
    setSlotError(null);

    if (!address.phone.trim() || !address.area.trim() || !address.street.trim()) {
      setSubmitError('Please complete your phone, area, and street address.');
      return;
    }
    if (!selectedSlot) {
      setSubmitError('Please select a delivery slot.');
      return;
    }
    if (!pricing.minOrderMet) {
      setSubmitError(`Add ${formatTaka(pricing.shortfall)} more to place the order.`);
      return;
    }

    if (!idemKeyRef.current) {
      idemKeyRef.current = generateIdempotencyKey();
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKeyRef.current,
        },
        body: JSON.stringify({
          phone: address.phone.trim(),
          address: {
            area: address.area.trim(),
            street: address.street.trim(),
            note: address.note.trim() || undefined,
          },
          slotStart: selectedSlot.slotStart,
          couponCode: coupon?.code ?? null,
          lines,
          guestToken,
        }),
      });

      const data = await res.json();

      if (res.ok && data.order?.id) {
        useCartStore.getState().clearCart();
        router.push(`/orders/${data.order.id}?new=1&guestToken=${encodeURIComponent(guestToken)}`);
        return;
      }

      // Error handling from server codes
      const code = data.code as string | undefined;
      if (code === 'SLOT_FULL' || code === 'SLOT_UNAVAILABLE') {
        setSlotError(
          data.error ?? 'That slot just filled up. Please pick another.',
        );
        setSelectedSlot(null);
        await refetchSlots();
        return;
      }
      if (code === 'MIN_ORDER_NOT_MET') {
        setSubmitError(
          `Add ${formatTaka(data.details?.shortfall ?? pricing.shortfall)} more to place the order.`,
        );
        return;
      }
      if (code === 'COUPON_INVALID') {
        setSubmitError(data.error ?? 'Your coupon is no longer valid.');
        return;
      }
      if (code === 'PRICE_CHANGED') {
        setSubmitError(
          'Some item prices changed. Please review your cart and try again.',
        );
        return;
      }
      if (code === 'OUT_OF_STOCK') {
        setSubmitError(data.error ?? 'An item is out of stock.');
        return;
      }

      setSubmitError(data.error ?? 'Could not place order. Please try again.');
    } catch {
      setSubmitError('Network error. Check your connection and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    pricing.minOrderMet &&
    !!selectedSlot &&
    address.phone.trim().length > 0 &&
    address.area.trim().length > 0 &&
    address.street.trim().length > 0 &&
    !submitting;

  return (
    <main className="mx-auto max-w-2xl px-4 pb-36 pt-4 sm:pt-6">
      <Link
        href="/cart"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to cart
      </Link>

      <h1 className="font-heading text-xl font-bold text-stone-900">Checkout</h1>

      <div className="mt-4 space-y-4">
        <AddressForm value={address} onChange={setAddress} />

        <SlotPicker
          slots={availableSlots}
          isLoading={slotsLoading}
          isError={slotsError}
          selectedStart={selectedSlot?.slotStart ?? null}
          onSelect={(slot) => {
            setSelectedSlot(slot);
            setSlotError(null);
          }}
          onRefresh={() => refetchSlots()}
          errorMessage={slotError}
        />

        <CheckoutSummary
          pricing={pricing}
          itemCount={itemCount}
          couponCode={coupon?.code ?? null}
        />
      </div>

      {submitError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Sticky bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur supports-backdrop-filter:bg-white/90">
        <div className="mx-auto max-w-2xl">
          <div className="mb-2 flex items-center justify-between text-xs text-stone-500">
            <span>Cash on delivery</span>
            <span className="font-heading text-base font-bold text-stone-900">
              {formatTaka(pricing.total)}
            </span>
          </div>
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={!canSubmit}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Placing order…
              </>
            ) : (
              `Place order · ${formatTaka(pricing.total)}`
            )}
          </button>
        </div>
      </div>
    </main>
  );
}