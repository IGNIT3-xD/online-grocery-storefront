import { describe, expect, it } from 'vitest';
import { fromDhakaDateTime, isSlotEligible, toDhakaParts } from './slot';

// Helper: build a slot at Dhaka wall-clock time
const slotAt = (year: number, month: number, day: number, startHour: number) => {
    const slotStart = fromDhakaDateTime(year, month, day, startHour);
    const slotEnd = fromDhakaDateTime(year, month, day, startHour + 2);
    return { slotStart, slotEnd, capacity: 20, bookedCount: 0 };
};

describe('slot rules', () => {
    it('roundtrips Dhaka parts', () => {
        const d = fromDhakaDateTime(2026, 0, 15, 10);
        expect(toDhakaParts(d)).toMatchObject({ year: 2026, month: 0, day: 15, hour: 10, minute: 0 });
    });

    it('rejects slot starting < now + 2h', () => {
        const now = fromDhakaDateTime(2026, 0, 15, 10);
        const tooSoon = slotAt(2026, 0, 15, 12); // starts at 12, now+2h = 12 → eligible actually
        expect(isSlotEligible(tooSoon, now)).toBe(true);

        const earlier = slotAt(2026, 0, 15, 11);
        expect(isSlotEligible(earlier, now)).toBe(false);
    });

    it('allows last slot 20–22', () => {
        const now = fromDhakaDateTime(2026, 0, 15, 8);
        expect(isSlotEligible(slotAt(2026, 0, 15, 20), now)).toBe(true);
    });

    it('rejects slot ending after 22:00', () => {
        const now = fromDhakaDateTime(2026, 0, 15, 8);
        expect(isSlotEligible(slotAt(2026, 0, 15, 21), now)).toBe(false);
    });

    it('rejects slot starting before 10:00', () => {
        const now = fromDhakaDateTime(2026, 0, 15, 4);
        expect(isSlotEligible(slotAt(2026, 0, 15, 8), now)).toBe(false);
    });
});