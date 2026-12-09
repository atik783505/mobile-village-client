'use client';

import { useEffect, useState } from 'react';
import { getAllProducts } from '@/lib/api/product';
import type { ProductData } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import Spinner from './ui/Spinner';

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const all: ProductData[] = (await getAllProducts()) || [];
        const featured = all.filter((p) => (p as any).isFeatured);
        setProducts((featured.length > 0 ? featured : all).slice(0, 4));
      } catch {
        setProducts([]);
      }
      setLoading(false);
    };
    loadProducts();
  }, []);

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Hand Picked</p>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Featured Products</h2>
        </div>
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" color="emerald" />
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Hand Picked</p>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Featured Products</h2>
        </div>
        <Link href="/allproduct" className="text-sm font-medium text-gray-500 hover:text-emerald-600 transition-colors">
          View All →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => {
          const price        = product.discountPrice ?? product.price;
          const hasDiscount  = product.discountPrice && product.discountPrice < product.price;
          const off          = hasDiscount ? Math.round(((product.price - product.discountPrice!) / product.price) * 100) : null;
          const image        = product.images?.[0];
          const stock        = product.stock ?? 0;
          const isOutOfStock = stock <= 0 && !product.isPreorder;

          return (
            <Link
              key={product.id}
              href={`/allproduct/${product.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200"
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden bg-gray-50">
                {image ? (
                  <Image src={image} alt={product.name} fill unoptimized loading="lazy"
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">No Image</div>
                )}
                {off && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    -{off}%
                  </span>
                )}
                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="rounded-lg bg-white/90 px-3 py-1 text-xs font-bold text-gray-700">Out of Stock</span>
                  </div>
                )}
              </div>
              {/* Info */}
              <div className="flex flex-1 flex-col p-4 gap-3">
                <div className="flex-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">{product.category}</span>
                  <h3 className="mt-1 text-sm font-bold text-gray-900 line-clamp-2 group-hover:text-emerald-600 transition-colors leading-snug">
                    {product.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-base font-extrabold text-gray-900">৳{Number(price).toLocaleString()}</span>
                    {hasDiscount && (
                      <span className="ml-1.5 text-xs text-gray-400 line-through">৳{Number(product.price).toLocaleString()}</span>
                    )}
                  </div>
                  <span className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white group-hover:bg-emerald-700 transition-colors">
                    View
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
