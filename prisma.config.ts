// prisma.config.ts
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: '.env.local' });

const directUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

export default defineConfig({
    schema: 'prisma/schema',
    ...(directUrl ? { datasource: { url: directUrl } } : {}),
    migrations: {
        path: 'prisma/migrations',
        seed: 'tsx prisma/seed.ts',
    },
});