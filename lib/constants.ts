// USD → BDT conversion.
export const CURRENCY_RATE_BDT = 125;

/** Minimum discounted merchandise subtotal to place an order (taka). */
export const MIN_ORDER_TAKA = 500;

/** Delivery fee when discounted merchandise subtotal is below the free threshold. */
export const DELIVERY_FEE_TAKA = 60;

/** At or above this discounted merchandise subtotal, delivery is free. */
export const FREE_DELIVERY_THRESHOLD_TAKA = 1500;

/** Dhaka is UTC+6 */
export const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/** Delivery slot configuration. */
export const SLOT_CONFIG = {
    windowHours: 2,
    /** First slot starts at 10:00 Dhaka time. */
    startHourDhaka: 10,
    /** No delivery after 22:00 Dhaka time. */
    endHourDhaka: 22,
    /** Earliest slot must start at least this many hours from now. */
    leadTimeHours: 2,
    /** Default capacity per window. */
    defaultCapacity: 20,
    /** Seed horizon in days. */
    seedDays: 7,
} as const;

/** Order statuses allowed in the MVP. */
export const ORDER_STATUSES = [
    'PLACED',
    'CONFIRMED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];