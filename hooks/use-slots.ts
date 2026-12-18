'use client';

import { useQuery } from '@tanstack/react-query';
import type { SlotDto } from '@/lib/types';

interface SlotsResponse {
    serverNow: string;
    slots: SlotDto[];
    byDate: Record<string, SlotDto[]>;
}

async function fetchSlots(): Promise<SlotsResponse> {
    const res = await fetch('/api/slots');
    if (!res.ok) throw new Error('Failed to load slots');
    return res.json();
}

export function useSlots() {
    return useQuery({
        queryKey: ['slots'],
        queryFn: fetchSlots,
        staleTime: 30 * 1000,
        refetchOnMount: 'always',
    });
}