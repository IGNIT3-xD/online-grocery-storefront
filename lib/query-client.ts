import { QueryClient } from '@tanstack/react-query';

const isServer = typeof window === 'undefined';

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Catalogue/slots stay fresh for 5 min on slow networks
                staleTime: 5 * 60 * 1000,
                // Keep cached data in memory for 30 min
                gcTime: 30 * 60 * 1000,
                // Retry once on network/5xx errors only
                retry: (failureCount, error) => {
                    if (failureCount >= 1) return false;
                    const status = (error as { status?: number })?.status;
                    if (status && status >= 400 && status < 500) return false;
                    return true;
                },
                // Don't refetch when tab refocuses (saves mobile data)
                refetchOnWindowFocus: false,
                // Reconnect refetch is useful after a drop, but don't hammer
                refetchOnReconnect: true,
            },
            mutations: {
                // Money endpoints (orders/coupons) should never auto-retry;
                // idempotency is handled by the caller
                retry: 0,
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
    if (isServer) {
        // Always new on server to avoid leaking across requests
        return makeQueryClient();
    }
    // Reuse singleton in browser
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
}