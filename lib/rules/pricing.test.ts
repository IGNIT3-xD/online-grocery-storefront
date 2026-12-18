import { describe, expect, it } from 'vitest';
import { calculateDeliveryFee, calculatePricing, calculateSubtotal } from './pricing';
import type { CartLine } from '@/lib/types';

const line = (unitPriceTaka: number, quantity = 1): CartLine => ({
    productId: Math.floor(Math.random() * 1e6),
    title: 'x',
    unitPriceTaka,
    quantity,
});

describe('pricing rules', () => {
    it('charges delivery under 1500', () => {
        const lines = [line(1499)];
        const r = calculatePricing(lines, 0);
        expect(r.subtotal).toBe(1499);
        expect(r.deliveryFee).toBe(60);
        expect(r.total).toBe(1559);
        expect(r.freeDelivery).toBe(false);
        expect(r.minOrderMet).toBe(true);
    });

    it('free delivery at exactly 1500 (R3 inclusive)', () => {
        const r = calculatePricing([line(1500)], 0);
        expect(r.deliveryFee).toBe(0);
        expect(r.total).toBe(1500);
        expect(r.freeDelivery).toBe(true);
    });

    it('blocks under 500 (R2)', () => {
        const r = calculatePricing([line(499)], 0);
        expect(r.minOrderMet).toBe(false);
        expect(r.shortfall).toBe(1);
    });

    it('coupon drops cart below 500 → blocked, not auto-removed (R5)', () => {
        const r = calculatePricing([line(550)], 100);
        expect(r.discountedSubtotal).toBe(450);
        expect(r.minOrderMet).toBe(false);
        expect(r.shortfall).toBe(50);
    });

    it('coupon drops below 1500 → delivery fee returns (R6)', () => {
        const r = calculatePricing([line(1550)], 100);
        expect(r.discountedSubtotal).toBe(1450);
        expect(r.deliveryFee).toBe(60);
        expect(r.total).toBe(1510);
    });

    it('caps discount at subtotal (R8)', () => {
        const r = calculatePricing([line(300)], 1000);
        expect(r.discount).toBe(300);
        expect(r.discountedSubtotal).toBe(0);
        expect(r.total).toBe(60);
    });

    it('subtotal multiplies quantity', () => {
        expect(calculateSubtotal([line(125, 3), line(50, 2)])).toBe(475);
    });

    it('fee helper is 0 at >=1500 and 60 below', () => {
        expect(calculateDeliveryFee(1500)).toBe(0);
        expect(calculateDeliveryFee(1499)).toBe(60);
    });
});