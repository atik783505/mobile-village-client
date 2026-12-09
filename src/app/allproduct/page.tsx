'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { getAllProducts } from '@/lib/api/product';
import type { ProductData } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import ProductFiltersClient from './ProductFiltersClient';
import PageLoader from '@/components/ui/PageLoader';
import { useSearchParams } from 'next/navigation';

const PAGE_SIZE = 12;

function AllProductContent() {
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const hasLoaded = useRef(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const allproducts = (await getAllProducts({
          search:   searchParams.get('search') ?? undefined,
          brand:    searchParams.get('brand') ?? undefined,
          category: searchParams.get('category') ?? undefined,
          minPrice: searchParams.get('minPrice') ?? undefined,
          maxPrice: searchParams.get('maxPrice') ?? undefined,
          inStock:  searchParams.get('inStock') === 'true',
          sortBy:   searchParams.get('sortBy') as any,
        })) || [];
        if (cancelled) return;
        setProducts(allproducts);
        setVisible(PAGE_SIZE);
      } catch {
        if (!cancelled) {
          setProducts([]);
          setError('Products load kora jayni. Ektu pore abar try korun.');
        }
      } finally {
        if (!cancelled) {
          hasLoaded.current = true;
          setLoading(false);
        }
      }
    };
    loadProducts();
    return () => { cancelled = true; };
  }, [searchParams]);

  // Full-page loader only on first load; filter changes keep the grid.
  if (loading && !hasLoaded.current) {
    return <PageLoader message="Loading products..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">All Products</h1>
          <p className="text-sm text-gray-500 mt-1">
            <span className="font-semibold text-gray-700">{products.length}</span> products found
          </p>
        </div>
      </div>

      {/* Filters — client component */}
      <ProductFiltersClient />

      {error && (
        <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Product grid */}
      {products.length === 0 ? (
        <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 text-base font-medium">No products found.</p>
          <p className="text-gray-400 text-xs mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
          {products.slice(0, visible).map((product) => {
            const stock       = product.stock ?? 0;
            const isOutOfStock = stock <= 0 && !product.isPreorder;
            const isLowStock  = stock > 0 && stock < 5;
            const mainImage   = product.images?.[0] ?? null;

            return (
              <div
                key={product.id ?? product.sku}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
              >
                <div className="relative h-48 bg-gray-50 w-full overflow-hidden">
                  {mainImage ? (
                    <Image
                      src={mainImage}
                      alt={product.name}
                      fill unoptimized loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-xs text-gray-400">
                      No Image
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                    {product.isPreorder && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100/90 text-indigo-700 border border-indigo-200">
                        Pre-order
                      </span>
                    )}
                    {!product.isPreorder && (
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
                        isOutOfStock  ? 'bg-rose-100/90 text-rose-700 border border-rose-200' :
                        isLowStock    ? 'bg-amber-100/90 text-amber-700 border border-amber-200' :
                                        'bg-emerald-100/90 text-emerald-700 border border-emerald-200'
                      }`}>
                        {isOutOfStock ? 'Out of Stock' : isLowStock ? `Low (${stock})` : `${stock} left`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {product.category}
                      </span>
                      {product.brand && (
                        <span className="text-[11px] font-medium text-gray-400">{product.brand}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {product.name}
                    </h3>
                    {product.shortDescription && (
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {product.shortDescription}
                      </p>
                    )}
                    {/* Star rating */}
                    {product.avgRating != null && (
                      <div className="flex items-center gap-1 mt-1">
                        {[1,2,3,4,5].map((s) => (
                          <svg key={s} className={`w-3 h-3 ${s <= Math.round(product.avgRating!) ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                        <span className="text-[10px] text-gray-400 ml-0.5">{product.avgRating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-bold text-gray-900">
                        ৳{(product.discountPrice ?? product.price).toLocaleString()}
                      </span>
                      {product.discountPrice && (
                        <span className="text-xs text-gray-400 line-through">
                          ৳{product.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/allproduct/${product.id}`}
                      className="text-xs font-semibold bg-gray-900 text-white px-3.5 py-2 rounded-xl hover:bg-emerald-600 transition-colors shadow-sm"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {visible < products.length && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="rounded-xl border border-emerald-600 px-6 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            Load More Products
          </button>
          <p className="text-xs text-gray-400">
            Showing {Math.min(visible, products.length)} of {products.length}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Allproduct() {
  return (
    <Suspense fallback={<PageLoader message="Loading products..." />}>
      <AllProductContent />
    </Suspense>
  );
}
