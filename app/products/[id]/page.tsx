// app/products/[id]/page.tsx
'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    CheckCircle2,
    Package,
    RefreshCw,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { useProduct } from '@/hooks/use-catalog';
import { useCartStore } from '@/stores/cart';
import { formatTaka } from '@/lib/utils';
import { FREE_DELIVERY_THRESHOLD_TAKA, MIN_ORDER_TAKA } from '@/lib/constants';
import { ProductImage } from '@/components/catalog/ProductImage';
import { QuantityStepper } from '@/components/product/QuantityStepper';
import { AddToCartBar } from '@/components/product/AddToCartBar';
import { ProductDetailSkeleton } from '@/components/product/ProductDetailSkeleton';

function ProductDetailContent() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const productId = Number(params.id);

    const { data: product, isLoading, isError, refetch } = useProduct(productId);
    const addItem = useCartStore((s) => s.addItem);

    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    const maxQty = product?.stock && product.stock > 0 ? product.stock : 1;
    const outOfStock = !product || product.stock <= 0;

    const handleAdd = () => {
        if (!product || outOfStock) return;
        addItem(
            {
                productId: product.id,
                title: product.title,
                unitPriceTaka: product.priceTaka,
                thumbnail: product.thumbnail,
            },
            quantity,
        );
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1800);
    };

    if (isLoading) {
        return (
            <main className="mx-auto max-w-4xl px-4 pb-32 pt-4">
                <ProductDetailSkeleton />
            </main>
        );
    }

    if (isError || !product) {
        return (
            <main className="mx-auto max-w-4xl px-4 pb-24 pt-6 text-center">
                <div className="mx-auto max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                    <p className="font-heading text-lg font-bold text-stone-900">
                        Product not found
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                        This item may have been removed or the link is invalid.
                    </p>
                    <div className="mt-5 flex items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Retry
                        </button>
                        <Link
                            href="/"
                            className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                        >
                            Back to shop
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <>
            <main className="mx-auto max-w-4xl px-4 pb-32 pt-4 sm:pt-6">
                {/* Back button */}
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </button>

                <div className="grid gap-6 sm:grid-cols-2">
                    {/* Image */}
                    <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-stone-200 bg-white">
                        <ProductImage src={product.thumbnail} alt={product.title} />
                        {outOfStock && (
                            <span className="absolute inset-0 flex items-center justify-center bg-white/75 text-sm font-bold uppercase tracking-wider text-stone-700">
                                Out of stock
                            </span>
                        )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col">
                        <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                            {product.category.replace(/-/g, ' ')}
                        </span>

                        <h1 className="mt-2 font-heading text-2xl font-bold leading-tight text-stone-900">
                            {product.title}
                        </h1>

                        <p className="mt-3 font-heading text-3xl font-semibold text-stone-900">
                            {formatTaka(product.priceTaka)}
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-xs font-medium">
                            {outOfStock ? (
                                <span className="text-red-600">Out of stock</span>
                            ) : product.stock <= 5 ? (
                                <span className="inline-flex items-center gap-1 text-amber-700">
                                    <Package className="h-3.5 w-3.5" />
                                    Only {product.stock} left in stock
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    In stock ({product.stock} available)
                                </span>
                            )}
                        </div>

                        {/* Quantity */}
                        <div className="mt-6">
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-stone-500">
                                Quantity
                            </label>
                            <QuantityStepper
                                value={quantity}
                                min={1}
                                max={maxQty}
                                onChange={setQuantity}
                            />
                        </div>

                        {/* Rules info */}
                        <div className="mt-6 space-y-2 rounded-xl border border-stone-200 bg-white p-3.5 text-xs text-stone-600">
                            <div className="flex items-center gap-2">
                                <Truck className="h-4 w-4 shrink-0 text-orange-500" />
                                <span>
                                    Free delivery over{' '}
                                    <strong>{formatTaka(FREE_DELIVERY_THRESHOLD_TAKA)}</strong>.
                                    Minimum order <strong>{formatTaka(MIN_ORDER_TAKA)}</strong>.
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 shrink-0 text-orange-500" />
                                <span>Cash on delivery · 2-hour delivery slots across Dhaka.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <AddToCartBar
                totalTaka={product.priceTaka * quantity}
                quantity={quantity}
                outOfStock={outOfStock}
                added={added}
                onAdd={handleAdd}
            />
        </>
    );
}

export default function ProductDetailPage() {
    return (
        <Suspense
            fallback={
                <main className="mx-auto max-w-4xl px-4 pb-32 pt-4">
                    <ProductDetailSkeleton />
                </main>
            }
        >
            <ProductDetailContent />
        </Suspense>
    );
}