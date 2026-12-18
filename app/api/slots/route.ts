import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DHAKA_OFFSET_MS } from '@/lib/constants';
import { fromDhakaDateTime, isSlotEligible, isSlotFull } from '@/lib/rules/slot';
import type { SlotDto } from '@/lib/types';

function dhakaDayRange(dateStr: string): { start: Date; end: Date } | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!m) return null;
    const year = Number(m[1]);
    const month = Number(m[2]) - 1;
    const day = Number(m[3]);
    const start = fromDhakaDateTime(year, month, day, 0, 0);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return { start, end };
}

export async function GET(req: NextRequest) {
    const dateParam = req.nextUrl.searchParams.get('date');
    const now = new Date();

    let where: { slotStart?: { gte?: Date; lt?: Date } } = {};
    if (dateParam) {
        const range = dhakaDayRange(dateParam);
        if (!range) {
            return NextResponse.json(
                { error: 'Invalid date. Use YYYY-MM-DD' },
                { status: 400 },
            );
        }
        where = { slotStart: { gte: range.start, lt: range.end } };
    } else {
        // Default: now → next 7 days
        where = {
            slotStart: {
                gte: new Date(now.getTime() - 6 * 60 * 60 * 1000), // include today's earlier slots for debugging; eligibility filters them
                lt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
            },
        };
    }

    try {
        const rows = await prisma.slotCapacity.findMany({
            where,
            orderBy: { slotStart: 'asc' },
        });

        const eligible = rows
            .filter((r) => isSlotEligible(r, now))
            .map<SlotDto>((r) => ({
                slotStart: r.slotStart.toISOString(),
                slotEnd: r.slotEnd.toISOString(),
                capacity: r.capacity,
                bookedCount: r.bookedCount,
                remaining: Math.max(0, r.capacity - r.bookedCount),
                full: isSlotFull(r),
            }));

        // Group by Dhaka date for easy client consumption
        const byDate: Record<string, SlotDto[]> = {};
        for (const s of eligible) {
            const dhaka = new Date(new Date(s.slotStart).getTime() + DHAKA_OFFSET_MS);
            const key = dhaka.toISOString().slice(0, 10);
            (byDate[key] ??= []).push(s);
        }

        return NextResponse.json({
            serverNow: now.toISOString(),
            slots: eligible,
            byDate,
        });
    } catch (err) {
        console.error('[slots]', err);
        return NextResponse.json(
            { error: 'Failed to load delivery slots' },
            { status: 500 },
        );
    }
}