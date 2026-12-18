export interface DummyProduct {
    id: number;
    title: string;
    price: number;
    category: string;
    thumbnail: string;
    stock?: number;
}

export interface ProductDto {
    id: number;
    title: string;
    priceTaka: number;
    category: string;
    thumbnail: string;
    stock: number;
}

export interface CategoryDto {
    slug: string;
    name: string;
}