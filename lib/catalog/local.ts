import 'server-only';
import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';
import { usdToBdt } from './currency';
import type { CategoryDto, DummyProduct, ProductDto } from './types';

const allProducts = productsData as DummyProduct[];
const allCategories = categoriesData as CategoryDto[];

function toProductDto(p: DummyProduct): ProductDto {
    return {
        id: p.id,
        title: p.title,
        priceTaka: usdToBdt(p.price),
        category: p.category,
        thumbnail: p.thumbnail,
        stock: p.stock ?? 50,
    };
}

export async function fetchCategories(): Promise<CategoryDto[]> {
    return allCategories;
}

export async function fetchProducts(params: {
    q?: string;
    category?: string;
    limit?: number;
    skip?: number;
}): Promise<{ products: ProductDto[]; total: number; limit: number; skip: number }> {
    const limit = Math.min(params.limit ?? 20, 50);
    const skip = params.skip ?? 0;
    const q = params.q?.trim().toLowerCase();

    let list = allProducts;
    
    if (params.category) {
        list = list.filter((p) => p.category === params.category);
    }
    if (q) {
        list = list.filter((p) => p.title.toLowerCase().includes(q));
    }

    const total = list.length;
    const page = list.slice(skip, skip + limit).map(toProductDto);

    return { products: page, total, limit, skip };
}

export async function fetchProductById(id: number): Promise<ProductDto | null> {
    const p = allProducts.find((x) => x.id === id);
    return p ? toProductDto(p) : null;
}