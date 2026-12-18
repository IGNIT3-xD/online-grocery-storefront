import {
    DELIVERY_FEE_TAKA,
    FREE_DELIVERY_THRESHOLD_TAKA,
    MIN_ORDER_TAKA,
} from '@/lib/constants';
import type { CartLine, PricingResult } from '@/lib/types';

export function calculateSubtotal(lines: CartLine[]): number {
    return lines.reduce((sum, line) => sum + line.unitPriceTaka * line.quantity, 0);
}

export function calculateDeliveryFee(discountedSubtotal: number): number {
    return discountedSubtotal >= FREE_DELIVERY_THRESHOLD_TAKA ? 0 : DELIVERY_FEE_TAKA;
}

/** Core pricing pipeline (R2–R4):  subtotal → discount → discountedSubtotal → min-order check → delivery fee → total*/
export function calculatePricing(
    lines: CartLine[],
    discountTaka: number,
    forceFreeDelivery = false,
): PricingResult {
    const subtotal = calculateSubtotal(lines);
    const discount = Math.max(0, Math.min(discountTaka, subtotal));
    const discountedSubtotal = subtotal - discount;

    const freeDelivery = forceFreeDelivery || discountedSubtotal >= FREE_DELIVERY_THRESHOLD_TAKA;
    const deliveryFee = freeDelivery ? 0 : DELIVERY_FEE_TAKA;

    const minOrderMet = discountedSubtotal >= MIN_ORDER_TAKA;
    const shortfall = minOrderMet ? 0 : MIN_ORDER_TAKA - discountedSubtotal;

    return {
        subtotal,
        discount,
        discountedSubtotal,
        deliveryFee,
        total: discountedSubtotal + deliveryFee,
        freeDelivery,
        minOrderMet,
        shortfall,
    };
}