import { describe, expect, it } from 'vitest';
import { evaluateCoupon } from './coupon';
import type { CouponLike } from '@/lib/types';

const base = (over: Partial<CouponLike> = {}): CouponLike => ({
    code: 'TEST',
    type: 'FIXED',
    value: 100,
    minSubtotal: 500,
    maxDiscount: null,
    startsAt: new Date(Date.now() - 3600_000),
    endsAt: new Date(Date.now() + 3600_000),
    usageLimit: null,
    perUserLimit: null,
    active: true,
    ...over,
});

describe('coupon rules', () => {
    it('applies fixed discount', () => {
        const r = evaluateCoupon(base(), { subtotal: 1000 });
        expect(r.applied).toBe(true);
        expect(r.discount).toBe(100);
    });

    it('caps percent with maxDiscount', () => {
        const r = evaluateCoupon(base({ type: 'PERCENT', value: 10, maxDiscount: 200 }), { subtotal: 5000 });
        expect(r.discount).toBe(200);
    });

    it('rejects below minSubtotal', () => {
        const r = evaluateCoupon(base({ minSubtotal: 1000 }), { subtotal: 900 });
        expect(r.applied).toBe(false);
        expect(r.code).toBe('COUPON_MIN_SUBTOTAL');
    });

    it('rejects expired', () => {
        const r = evaluateCoupon(base({ endsAt: new Date(Date.now() - 1000) }), { subtotal: 1000 });
        expect(r.applied).toBe(false);
        expect(r.code).toBe('COUPON_EXPIRED');
    });

    it('rejects usage limit', () => {
        const r = evaluateCoupon(base({ usageLimit: 5 }), { subtotal: 1000, usedCount: 5 });
        expect(r.applied).toBe(false);
        expect(r.code).toBe('COUPON_USAGE_LIMIT');
    });

    it('free delivery coupon sets forceFreeDelivery', () => {
        const r = evaluateCoupon(base({ type: 'FREE_DELIVERY', value: 0 }), { subtotal: 1000 });
        expect(r.applied).toBe(true);
        expect(r.forceFreeDelivery).toBe(true);
        expect(r.discount).toBe(0);
    });
});