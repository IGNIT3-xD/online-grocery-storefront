import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

function hashGuestToken(token?: string | null): string | null {
    if (!token) return null;
    return crypto.createHash('sha256').update(token).digest('hex');
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;

    try {
        const order = await prisma.order.findUnique({ where: { id } });
        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const sessionUser = await getSessionUser();
        const guestToken =
            req.headers.get('x-guest-token') ?? req.nextUrl.searchParams.get('guestToken');

        const isOwner =
            (sessionUser != null && order.userId === sessionUser.id) ||
            (guestToken != null && order.guestTokenHash === hashGuestToken(guestToken));

        if (!isOwner) {
            return NextResponse.json({ error: 'Not authorized to view this order' }, { status: 403 });
        }

        return NextResponse.json({ order });
    } catch (err) {
        console.error('[orders/:id GET]', err);
        return NextResponse.json({ error: 'Failed to load order' }, { status: 500 });
    }
}