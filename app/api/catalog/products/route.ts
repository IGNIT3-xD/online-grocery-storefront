import { NextRequest, NextResponse } from 'next/server';
import { fetchProducts } from '@/lib/catalog/local';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') ?? undefined;
    const category = searchParams.get('category') ?? undefined;
    const limit = Number(searchParams.get('limit') ?? 20);
    const skip = Number(searchParams.get('skip') ?? 0);

    try {
        const data = await fetchProducts({
            q,
            category,
            limit: Number.isFinite(limit) ? limit : 20,
            skip: Number.isFinite(skip) ? skip : 0,
        });
        return NextResponse.json(data);
    } catch (err) {
        console.error('[catalog/products]', err);
        return NextResponse.json(
            { error: 'Failed to load products' },
            { status: 502 },
        );
    }
}