import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { fetchProductById } from '@/lib/catalog/local';
import { evaluateCoupon } from '@/lib/rules/coupon';
import { calculatePricing, calculateSubtotal } from '@/lib/rules/pricing';
import { toOrderItemsSnapshot, isValidPhone } from '@/lib/rules/order';
import { isSlotEligible } from '@/lib/rules/slot';
import {
    AppError,
    CouponInvalidError,
    ErrorCode,
    IdempotencyKeyReusedError,
    MinOrderNotMetError,
    OutOfStockError,
    PriceChangedError,
    SlotFullError,
    SlotUnavailableError,
    ValidationError,
} from '@/lib/error';
import type { CartLine, CreateOrderRequest } from '@/lib/types';
import { Prisma } from '@/generated/prisma/client';
import { getSessionUser } from '@/lib/auth/session';

function hashGuestToken(token?: string | null): string | null {
    if (!token) return null;
    return crypto.createHash('sha256').update(token).digest('hex');
}

function payloadHash(body: unknown): string {
    return crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');
}

export async function GET(req: NextRequest) {
    try {
        const sessionUser = await getSessionUser();
        const { searchParams } = new URL(req.url);
        const guestToken =
            searchParams.get('guestToken') ?? req.headers.get('x-guest-token');
        const guestTokenHash = hashGuestToken(guestToken);

        // 1. Logged-in user: show their orders + matching phone/guest orders
        if (sessionUser) {
            const orConditions: Prisma.OrderWhereInput[] = [
                { userId: sessionUser.id },
            ];
            if (sessionUser.phone) {
                orConditions.push({ phone: sessionUser.phone });
            }
            if (guestTokenHash) {
                orConditions.push({ guestTokenHash });
            }

            const orders = await prisma.order.findMany({
                where: { OR: orConditions },
                orderBy: { createdAt: 'desc' },
                take: 30,
            });

            return NextResponse.json({ orders, mode: 'user' });
        }

        // 2. Guest: match by guest token
        if (guestTokenHash) {
            const orders = await prisma.order.findMany({
                where: { guestTokenHash },
                orderBy: { createdAt: 'desc' },
                take: 30,
            });
            return NextResponse.json({ orders, mode: 'guest' });
        }

        // 3. Neither session nor guest token → empty list
        return NextResponse.json({ orders: [], mode: 'guest' });
    } catch (err) {
        console.error('[orders GET]', err);
        return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const idemKey = req.headers.get('Idempotency-Key');
    if (!idemKey) {
        return NextResponse.json(
            { error: 'Idempotency-Key header is required', code: ErrorCode.VALIDATION },
            { status: 400 },
        );
    }

    let body: CreateOrderRequest;
    try {
        body = (await req.json()) as CreateOrderRequest;
    } catch {
        return NextResponse.json(
            { error: 'Invalid JSON body', code: ErrorCode.VALIDATION },
            { status: 400 },
        );
    }

    const hash = payloadHash(body);

    try {
        // 1. Check existing idempotency key
        const existingKey = await prisma.idempotencyKey.findUnique({
            where: { key: idemKey },
        });
        if (existingKey) {
            const stored = existingKey.response as {
                payloadHash?: string;
                orderId?: string;
            };
            if (stored.payloadHash && stored.payloadHash !== hash) {
                throw new IdempotencyKeyReusedError();
            }
            const order = stored.orderId
                ? await prisma.order.findUnique({ where: { id: stored.orderId } })
                : null;
            return NextResponse.json({ order, idempotentReplay: true }, { status: 200 });
        }

        // 2. Basic validation
        if (!body.phone || !isValidPhone(body.phone)) {
            throw new ValidationError('Enter a valid Bangladeshi phone number');
        }
        if (!body.slotStart) {
            throw new ValidationError('Delivery slot is required');
        }
        if (!Array.isArray(body.lines) || body.lines.length === 0) {
            throw new ValidationError('Cart is empty');
        }
        if (!body.address?.area || !body.address?.street) {
            throw new ValidationError('Area and street are required');
        }

        // Resolve session user (authoritative) with body fallback
        const sessionUser = await getSessionUser();
        const effectiveUserId = sessionUser?.id ?? body.userId ?? null;

        // 3. Revalidate products & prices from catalog (R14, R15)
        const priceDiffs: Array<{
            productId: number;
            oldPrice: number;
            newPrice: number;
        }> = [];
        const verifiedLines: CartLine[] = [];

        for (const line of body.lines) {
            const product = await fetchProductById(line.productId);
            if (!product) {
                throw new ValidationError(`Product ${line.productId} not found`);
            }
            if (line.quantity <= 0) {
                throw new ValidationError(`Invalid quantity for product ${product.id}`);
            }
            if (line.quantity > product.stock) {
                throw new OutOfStockError(product.id, product.stock);
            }
            if (product.priceTaka !== line.unitPriceTaka) {
                priceDiffs.push({
                    productId: product.id,
                    oldPrice: line.unitPriceTaka,
                    newPrice: product.priceTaka,
                });
            }
            verifiedLines.push({
                productId: product.id,
                title: product.title,
                unitPriceTaka: product.priceTaka,
                quantity: line.quantity,
                thumbnail: product.thumbnail,
            });
        }

        if (priceDiffs.length > 0) {
            throw new PriceChangedError(priceDiffs);
        }

        // 4. Validate slot and coupon before transaction
        const slotStartDate = new Date(body.slotStart);
        if (Number.isNaN(slotStartDate.getTime())) {
            throw new ValidationError('Invalid slotStart');
        }

        const slotRow = await prisma.slotCapacity.findUnique({
            where: { slotStart: slotStartDate },
        });
        if (!slotRow || !isSlotEligible(slotRow, new Date())) {
            throw new SlotUnavailableError();
        }
        if (slotRow.bookedCount >= slotRow.capacity) {
            throw new SlotFullError();
        }

        const subtotal = calculateSubtotal(verifiedLines);
        let discount = 0;
        let forceFreeDelivery = false;
        let couponCode: string | null = null;

        if (body.couponCode) {
            const code = body.couponCode.trim().toUpperCase();
            const coupon = await prisma.coupon.findUnique({ where: { code } });
            if (!coupon) {
                throw new CouponInvalidError('Coupon not found');
            }
            const [usedCount, usedByUser] = await Promise.all([
                prisma.couponRedemption.count({ where: { couponCode: code } }),
                effectiveUserId != null
                    ? prisma.couponRedemption.count({
                        where: { couponCode: code, userId: effectiveUserId },
                    })
                    : Promise.resolve(0),
            ]);

            const evalResult = evaluateCoupon(coupon, {
                subtotal,
                usedCount,
                usedByUser,
            });
            if (!evalResult.applied) {
                throw new CouponInvalidError(
                    evalResult.reason ?? 'Coupon cannot be applied',
                    (evalResult.code as any) ?? ErrorCode.COUPON_INVALID,
                );
            }
            discount = evalResult.discount;
            forceFreeDelivery = evalResult.forceFreeDelivery;
            couponCode = code;
        }

        const pricing = calculatePricing(
            verifiedLines,
            discount,
            forceFreeDelivery,
        );
        if (!pricing.minOrderMet) {
            throw new MinOrderNotMetError(pricing.shortfall);
        }

        const itemsSnapshot = toOrderItemsSnapshot(verifiedLines);
        const guestTokenHash = hashGuestToken(body.guestToken);

        // 5. Atomic transaction: reserve slot, create order, redemption, idempotency
        const createdOrder = await prisma.$transaction(async (tx) => {
            const updated = await tx.$queryRaw<Array<{ slot_start: Date }>>`
        UPDATE slot_capacity
        SET booked_count = booked_count + 1
        WHERE slot_start = ${slotStartDate}
          AND booked_count < capacity
        RETURNING slot_start
      `;

            if (updated.length === 0) {
                throw new SlotFullError();
            }

            const order = await tx.order.create({
                data: {
                    userId: effectiveUserId,
                    guestTokenHash,
                    phone: body.phone.trim(),
                    address: body.address,
                    slotStart: slotRow.slotStart,
                    slotEnd: slotRow.slotEnd,
                    items: itemsSnapshot as unknown as Prisma.InputJsonValue,
                    subtotal: pricing.subtotal,
                    discount: pricing.discount,
                    deliveryFee: pricing.deliveryFee,
                    total: pricing.total,
                    couponCode,
                    idempotencyKey: idemKey,
                },
            });

            if (couponCode) {
                await tx.couponRedemption.create({
                    data: {
                        couponCode,
                        orderId: order.id,
                        userId: effectiveUserId,
                    },
                });
            }

            await tx.idempotencyKey.create({
                data: {
                    key: idemKey,
                    scope: 'ORDER_CREATE',
                    response: { payloadHash: hash, orderId: order.id },
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                },
            });

            return order;
        });

        return NextResponse.json({ order: createdOrder }, { status: 201 });
    } catch (err) {
        console.error('[orders POST]', err);

        // Handle unique constraint race on idempotencyKey
        if (
            typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            (err as { code?: string }).code === 'P2002'
        ) {
            const existing = await prisma.idempotencyKey.findUnique({
                where: { key: idemKey },
            });
            if (existing) {
                const stored = existing.response as {
                    payloadHash?: string;
                    orderId?: string;
                };
                if (stored.payloadHash === hash && stored.orderId) {
                    const order = await prisma.order.findUnique({
                        where: { id: stored.orderId },
                    });
                    return NextResponse.json(
                        { order, idempotentReplay: true },
                        { status: 200 },
                    );
                }
                return NextResponse.json(
                    {
                        error: 'Idempotency key reused with different payload',
                        code: ErrorCode.IDEMPOTENCY_KEY_REUSED,
                    },
                    { status: 409 },
                );
            }
        }

        if (err instanceof AppError) {
            return NextResponse.json(
                { error: err.message, code: err.code, details: err.details },
                { status: err.status },
            );
        }

        return NextResponse.json(
            { error: 'Failed to create order', code: ErrorCode.INTERNAL },
            { status: 500 },
        );
    }
}