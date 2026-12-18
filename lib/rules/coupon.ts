import { DELIVERY_FEE_TAKA } from '@/lib/constants';
import { CouponInvalidError, ErrorCode } from '@/lib/error';
import type { CouponApplication, CouponLike } from '@/lib/types';

export interface CouponContext {
    now?: Date;
    subtotal: number;
    usedCount?: number;
    usedByUser?: number;
}

/** Pure coupon evaluation.
 * Returns { discount, forceFreeDelivery } without throwing, so the UI can
 * display "this coupon saves X but adds Y delivery" (R6).
 */
export function evaluateCoupon(
    coupon: CouponLike | null | undefined,
    ctx: CouponContext,
): {
    applied: boolean;
    discount: number;
    forceFreeDelivery: boolean;
    reason?: string;
    code?: string;
} {
    if (!coupon) return { applied: false, discount: 0, forceFreeDelivery: false };

    const now = ctx.now ?? new Date();

    if (!coupon.active) {
        return { applied: false, discount: 0, forceFreeDelivery: false, reason: 'Coupon is not active', code: ErrorCode.COUPON_INVALID };
    }
    if (now < coupon.startsAt) {
        return { applied: false, discount: 0, forceFreeDelivery: false, reason: 'Coupon has not started yet', code: ErrorCode.COUPON_INVALID };
    }
    if (now > coupon.endsAt) {
        return { applied: false, discount: 0, forceFreeDelivery: false, reason: 'Coupon has expired', code: ErrorCode.COUPON_EXPIRED };
    }
    if (coupon.usageLimit != null && (ctx.usedCount ?? 0) >= coupon.usageLimit) {
        return { applied: false, discount: 0, forceFreeDelivery: false, reason: 'Coupon usage limit reached', code: ErrorCode.COUPON_USAGE_LIMIT };
    }
    if (coupon.perUserLimit != null && (ctx.usedByUser ?? 0) >= coupon.perUserLimit) {
        return { applied: false, discount: 0, forceFreeDelivery: false, reason: 'You have already used this coupon', code: ErrorCode.COUPON_USAGE_LIMIT };
    }
    if (ctx.subtotal < coupon.minSubtotal) {
        return {
            applied: false,
            discount: 0,
            forceFreeDelivery: false,
            reason: `Minimum basket of ৳${coupon.minSubtotal} required for this coupon`,
            code: ErrorCode.COUPON_MIN_SUBTOTAL,
        };
    }

    if (coupon.type === 'FREE_DELIVERY') {
        return { applied: true, discount: 0, forceFreeDelivery: true };
    }

    let discount = 0;
    if (coupon.type === 'FIXED') {
        discount = coupon.value;
    } else if (coupon.type === 'PERCENT') {
        discount = Math.floor((ctx.subtotal * coupon.value) / 100);
        if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
    }

    // Cap at subtotal (R8: never negative)
    discount = Math.max(0, Math.min(discount, ctx.subtotal));

    return { applied: true, discount, forceFreeDelivery: false };
}

/** 
 * Compute the net saving relative to no coupon, accounting for delivery fee
 * being re-applied when the discounted subtotal falls under the free threshold.
 */
export function calculateNetSaving(args: {
    subtotal: number;
    discount: number;
    forceFreeDelivery: boolean;
    baseDeliveryFee: number;
}): { netSaving: number; deliveryFeeDelta: number } {
    const { subtotal, discount, forceFreeDelivery, baseDeliveryFee } = args;
    const discountedSubtotal = subtotal - discount;
    const freeAfter = forceFreeDelivery || discountedSubtotal >= 1500;
    const deliveryAfter = freeAfter ? 0 : DELIVERY_FEE_TAKA;
    const deliveryFeeDelta = deliveryAfter - baseDeliveryFee;
    const netSaving = discount - deliveryFeeDelta;
    return { netSaving, deliveryFeeDelta };
}