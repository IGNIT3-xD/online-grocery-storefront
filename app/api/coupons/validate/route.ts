import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { evaluateCoupon, calculateNetSaving } from '@/lib/rules/coupon';
import { calculatePricing, calculateSubtotal } from '@/lib/rules/pricing';
import { AppError, ErrorCode } from '@/lib/error';
import type { CartLine } from '@/lib/types';

export async function POST(req: NextRequest) {
    let body: { code?: string; lines?: CartLine[]; userId?: number | null };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body', code: ErrorCode.VALIDATION }, { status: 400 });
    }

    const code = body.code?.trim().toUpperCase();
    const lines = body.lines ?? [];

    if (!code) {
        return NextResponse.json({ error: 'Coupon code is required', code: ErrorCode.VALIDATION }, { status: 400 });
    }
    if (!Array.isArray(lines) || lines.length === 0) {
        return NextResponse.json({ error: 'Cart is empty', code: ErrorCode.VALIDATION }, { status: 400 });
    }

    try {
        const subtotal = calculateSubtotal(lines);
        const basePricing = calculatePricing(lines, 0);

        const coupon = await prisma.coupon.findUnique({ where: { code } });
        if (!coupon) {
            return NextResponse.json(
                { valid: false, reason: 'Coupon not found', code: ErrorCode.COUPON_INVALID },
                { status: 422 },
            );
        }

        const [usedCount, usedByUser] = await Promise.all([
            prisma.couponRedemption.count({ where: { couponCode: code } }),
            body.userId != null
                ? prisma.couponRedemption.count({ where: { couponCode: code, userId: body.userId } })
                : Promise.resolve(0),
        ]);

        const evalResult = evaluateCoupon(coupon, {
            subtotal,
            usedCount,
            usedByUser,
        });

        if (!evalResult.applied) {
            return NextResponse.json(
                {
                    valid: false,
                    reason: evalResult.reason ?? 'Coupon cannot be applied',
                    code: evalResult.code ?? ErrorCode.COUPON_INVALID,
                    baseDeliveryFee: basePricing.deliveryFee,
                },
                { status: 422 },
            );
        }

        const pricing = calculatePricing(lines, evalResult.discount, evalResult.forceFreeDelivery);

        const net = calculateNetSaving({
            subtotal,
            discount: evalResult.discount,
            forceFreeDelivery: evalResult.forceFreeDelivery,
            baseDeliveryFee: basePricing.deliveryFee,
        });

        return NextResponse.json({
            valid: true,
            coupon: {
                code: coupon.code,
                type: coupon.type,
                discount: evalResult.discount,
                forceFreeDelivery: evalResult.forceFreeDelivery,
            },
            pricing: {
                ...pricing,
                // R5: if this coupon drops the cart below ৳500, surface it clearly
                blockedByMinOrder: !pricing.minOrderMet,
            },
            netSaving: net.netSaving,
            deliveryFeeDelta: net.deliveryFeeDelta,
        });
    } catch (err) {
        console.error('[coupons/validate]', err);
        if (err instanceof AppError) {
            return NextResponse.json({ error: err.message, code: err.code, details: err.details }, { status: err.status });
        }
        return NextResponse.json({ error: 'Failed to validate coupon', code: ErrorCode.INTERNAL }, { status: 500 });
    }
}