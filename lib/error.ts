export const ErrorCode = {
    VALIDATION: 'VALIDATION_ERROR',
    MIN_ORDER_NOT_MET: 'MIN_ORDER_NOT_MET',
    COUPON_INVALID: 'COUPON_INVALID',
    COUPON_EXPIRED: 'COUPON_EXPIRED',
    COUPON_USAGE_LIMIT: 'COUPON_USAGE_LIMIT',
    COUPON_MIN_SUBTOTAL: 'COUPON_MIN_SUBTOTAL',
    SLOT_FULL: 'SLOT_FULL',
    SLOT_UNAVAILABLE: 'SLOT_UNAVAILABLE',
    PRICE_CHANGED: 'PRICE_CHANGED',
    OUT_OF_STOCK: 'OUT_OF_STOCK',
    IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
    NOT_FOUND: 'NOT_FOUND',
    UNAUTHORIZED: 'UNAUTHORIZED',
    INTERNAL: 'INTERNAL_ERROR',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

export class AppError extends Error {
    constructor(
        public readonly code: ErrorCodeValue,
        message: string,
        public readonly status: number = 400,
        public readonly details?: Record<string, unknown>,
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export class MinOrderNotMetError extends AppError {
    constructor(public readonly shortfall: number) {
        super(
            ErrorCode.MIN_ORDER_NOT_MET,
            `Add ৳${shortfall} more to place your order`,
            422,
            { shortfall },
        );
    }
}

export class SlotFullError extends AppError {
    constructor() {
        super(ErrorCode.SLOT_FULL, 'That slot just filled up', 409);
    }
}

export class SlotUnavailableError extends AppError {
    constructor() {
        super(ErrorCode.SLOT_UNAVAILABLE, 'That delivery slot is no longer available', 409);
    }
}

export class CouponInvalidError extends AppError {
    constructor(reason: string, code: ErrorCodeValue = ErrorCode.COUPON_INVALID) {
        super(code, reason, 422);
    }
}

export class PriceChangedError extends AppError {
    constructor(public readonly diffs: Array<{ productId: number; oldPrice: number; newPrice: number }>) {
        super(ErrorCode.PRICE_CHANGED, 'Some prices changed — review your cart', 409, { diffs });
    }
}

export class IdempotencyKeyReusedError extends AppError {
    constructor() {
        super(ErrorCode.IDEMPOTENCY_KEY_REUSED, 'Idempotency key reused with a different payload', 409);
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: Record<string, unknown>) {
        super(ErrorCode.VALIDATION, message, 400, details);
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Not found') {
        super(ErrorCode.NOT_FOUND, message, 404);
    }
}

export class OutOfStockError extends AppError {
    constructor(productId: number, available: number) {
        super(ErrorCode.OUT_OF_STOCK, `Product ${productId} only has ${available} in stock`, 409, {
            productId,
            available,
        });
    }
}