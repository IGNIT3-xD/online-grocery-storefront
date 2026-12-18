import { NextResponse } from 'next/server';
import { fetchCategories } from '@/lib/catalog/local';

export async function GET() {
    try {
        const categories = await fetchCategories();
        return NextResponse.json({ categories });
    } catch (err) {
        console.error('[catalog/categories]', err);
        return NextResponse.json(
            { error: 'Failed to load categories' },
            { status: 502 },
        );
    }
}