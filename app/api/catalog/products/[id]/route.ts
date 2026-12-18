import { NextResponse } from 'next/server';
import { fetchProductById } from '@/lib/catalog/local';

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'Invalid product id' }, { status: 400 });
    }

    try {
        const product = await fetchProductById(id);
        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }
        return NextResponse.json({ product });
    } catch (err) {
        console.error('[catalog/products/:id]', err);
        return NextResponse.json(
            { error: 'Failed to load product' },
            { status: 502 },
        );
    }
}