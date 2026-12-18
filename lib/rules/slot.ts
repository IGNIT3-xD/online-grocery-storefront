import { DHAKA_OFFSET_MS, SLOT_CONFIG } from '@/lib/constants';

export interface SlotCandidate {
    slotStart: Date;
    slotEnd: Date;
    capacity: number;
    bookedCount: number;
}

/** Convert any Date to its BD time */
export function toDhakaParts(date: Date): { year: number; month: number; day: number; hour: number; minute: number } {
    const d = new Date(date.getTime() + DHAKA_OFFSET_MS);
    return {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth(),
        day: d.getUTCDate(),
        hour: d.getUTCHours(),
        minute: d.getUTCMinutes(),
    };
}

/** Build a UTC Date for a BD calendar date at a given BD hour. */
export function fromDhakaDateTime(year: number, month: number, day: number, hour: number, minute = 0): Date {
    return new Date(Date.UTC(year, month, day, hour, minute) - DHAKA_OFFSET_MS);
}

/** Is a slot eligible to be offered to the customer right now? */
export function isSlotEligible(slot: { slotStart: Date; slotEnd: Date }, now = new Date()): boolean {
    const minStart = new Date(now.getTime() + SLOT_CONFIG.leadTimeHours * 3600_000);
    if (slot.slotStart < minStart) return false;

    const endParts = toDhakaParts(slot.slotEnd);
    if (endParts.hour > SLOT_CONFIG.endHourDhaka) return false;
    if (endParts.hour === SLOT_CONFIG.endHourDhaka && endParts.minute > 0) return false;

    const startParts = toDhakaParts(slot.slotStart);
    const lastStartHour = SLOT_CONFIG.endHourDhaka - SLOT_CONFIG.windowHours;
    if (startParts.hour < SLOT_CONFIG.startHourDhaka || startParts.hour > lastStartHour) return false;

    return true;
}

export function isSlotFull(slot: { capacity: number; bookedCount: number }): boolean {
    return slot.bookedCount >= slot.capacity;
}

/** List slots with eligibility + fullness applied. */
export function filterAvailableSlots<T extends SlotCandidate>(slots: T[], now = new Date()) {
    return slots
        .filter((s) => isSlotEligible(s, now))
        .map((s) => ({
            ...s,
            remaining: Math.max(0, s.capacity - s.bookedCount),
            full: isSlotFull(s),
        }));
}