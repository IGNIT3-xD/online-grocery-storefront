'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface AuthUser {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    phone?: string;
    address?: {
        area: string;
        street: string;
    };
}

async function fetchMe(): Promise<{ user: AuthUser | null }> {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return { user: null };
    return res.json();
}

export function useAuth() {
    const queryClient = useQueryClient();

    const meQuery = useQuery({
        queryKey: ['auth', 'me'],
        queryFn: fetchMe,
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const loginMutation = useMutation({
        mutationFn: async (credentials: { username: string; password: string }) => {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error ?? 'Login failed');
            }
            return data as { user: AuthUser };
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['auth', 'me'], { user: data.user });
            queryClient.invalidateQueries({ queryKey: ['orders', 'mine'] });
        },
    });

    const logoutMutation = useMutation({
        mutationFn: async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
        },
        onSuccess: () => {
            queryClient.setQueryData(['auth', 'me'], { user: null });
            queryClient.removeQueries({ queryKey: ['orders', 'mine'] });
        },
    });

    return {
        user: meQuery.data?.user ?? null,
        isLoading: meQuery.isLoading,
        isAuthenticated: !!meQuery.data?.user,
        login: loginMutation,
        logout: logoutMutation,
    };
}