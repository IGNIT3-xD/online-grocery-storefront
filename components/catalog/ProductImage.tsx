'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ProductImageProps {
    src?: string;
    alt: string;
}

export function ProductImage({ src, alt }: ProductImageProps) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-emerald-50 to-amber-50 text-3xl">
                🥬
            </div>
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 640px) 50vw, 220px"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setFailed(true)}
        />
    );
}