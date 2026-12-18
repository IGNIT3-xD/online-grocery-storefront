import type { CartLine } from '@/lib/types';

export interface OrderItemSnapshot {
    productId: number;
    title: string;
    unitPriceTaka: number;
    quantity: number;
    lineTotal: number;
}

export function toOrderItemsSnapshot(lines: CartLine[]): OrderItemSnapshot[] {
    return lines.map((l) => ({
        productId: l.productId,
        title: l.title,
        unitPriceTaka: l.unitPriceTaka,
        quantity: l.quantity,
        lineTotal: l.unitPriceTaka * l.quantity,
    }));
}

export function isValidPhone(phone: string): boolean {
    // Bangladesh mobile: optional +880, then 1 and 9 digits
    return /^(?:\+?880|0)?1[3-9]\d{8}$/.test(phone.trim());
}