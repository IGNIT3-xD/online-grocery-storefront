import 'dotenv/config';
import { config } from 'dotenv';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { CouponType } from '../generated/prisma/enums';

config({ path: '.env.local' });

const adapter = new PrismaPg({
    connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

// Asia/Dhaka is UTC+6 with no DST
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/** UTC Date corresponding to "dayOffset days from today in Dhaka, at dhakaHour:00 Dhaka time" */
function dhakaSlot(dayOffset: number, dhakaHour: number): Date {
    const now = new Date();
    const dhakaNow = new Date(now.getTime() + DHAKA_OFFSET_MS);
    const dhakaTargetMs = Date.UTC(
        dhakaNow.getUTCFullYear(),
        dhakaNow.getUTCMonth(),
        dhakaNow.getUTCDate() + dayOffset,
        dhakaHour,
        0,
        0,
        0,
    );
    return new Date(dhakaTargetMs - DHAKA_OFFSET_MS);
}

async function seedCoupons() {
    const now = new Date();
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await prisma.coupon.upsert({
        where: { code: 'WELCOME100' },
        update: {},
        create: {
            code: 'WELCOME100',
            type: CouponType.FIXED,
            value: 100,
            minSubtotal: 500,
            endsAt: in30Days,
        },
    });

    await prisma.coupon.upsert({
        where: { code: 'FREEDEL' },
        update: {},
        create: {
            code: 'FREEDEL',
            type: CouponType.FREE_DELIVERY,
            value: 0,
            minSubtotal: 500,
            endsAt: in30Days,
        },
    });

    await prisma.coupon.upsert({
        where: { code: 'SAVE10' },
        update: {},
        create: {
            code: 'SAVE10',
            type: CouponType.PERCENT,
            value: 10,
            minSubtotal: 500,
            maxDiscount: 200,
            endsAt: in30Days,
        },
    });
}

async function seedSlots() {
    // 2-hour windows from 10:00 to 22:00 Dhaka time
    const startHours = [10, 12, 14, 16, 18, 20];
    const days = 7;

    const rows = [];
    for (let day = 0; day < days; day++) {
        for (const hour of startHours) {
            rows.push({
                slotStart: dhakaSlot(day, hour),
                slotEnd: dhakaSlot(day, hour + 2),
                capacity: 20,
                bookedCount: 0,
            });
        }
    }

    await prisma.slotCapacity.createMany({
        data: rows,
        skipDuplicates: true,
    });
}

async function main() {
    await seedCoupons();
    await seedSlots();

    const [coupons, slots] = await Promise.all([
        prisma.coupon.count(),
        prisma.slotCapacity.count(),
    ]);

    console.log(`Seed complete: ${coupons} coupons, ${slots} slots`);
}

main()
    .catch((err) => {
        console.error(err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });