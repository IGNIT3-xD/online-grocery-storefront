import { createSerwistRoute } from '@serwist/turbopack';

export const { GET } = createSerwistRoute({
    swSrc: 'sw.ts',
    useNativeEsbuild: true,
});