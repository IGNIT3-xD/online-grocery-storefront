import type { OrderStatus, CouponType } from '@/generated/prisma/enums';

export interface CartLine {
    productId: number;
    title: string;
    unitPriceTaka: number;
    quantity: number;
    thumbnail?: string;
}

export interface PricingResult {
    subtotal: number;
    discount: number;
    discountedSubtotal: number;
    deliveryFee: number;
    total: number;
    freeDelivery: boolean;
    minOrderMet: boolean;
    shortfall: number;
}

export interface CouponLike {
    code: string;
    type: CouponType | 'FIXED' | 'PERCENT' | 'FREE_DELIVERY';
    value: number;
    minSubtotal: number;
    maxDiscount: number | null;
    startsAt: Date;
    endsAt: Date;
    usageLimit: number | null;
    perUserLimit: number | null;
    active: boolean;
}

export interface CouponApplication {
    coupon: CouponLike;
    valid: boolean;
    reason?: string;
    discount: number;
    deliveryFeeOverride?: number;
}

export interface SlotDto {
    slotStart: string;
    slotEnd: string;
    capacity: number;
    bookedCount: number;
    remaining: number;
    full: boolean;
}