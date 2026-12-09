'use client';

import { useEffect, useState } from 'react';
import { getProduct } from '@/lib/api/product';
import React from 'react';
import Image from 'next/image';
import { CheckCircle2, XCircle, Tag, ShieldCheck } from 'lucide-react';
import AddToCartButton from '@/components/AddToCart';
import ReviewsSection from './ReviewsSection';
import PageLoader from '@/components/ui/PageLoader';
import { useParams } from 'next/navigation';
import type { ProductData } from '@/types';
import WishlistButton from '@/components/WishlistButton';
import Link from 'next/link';

const SingleProduct = () => {
  const params = useParams();
  const id = params.id as string;
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const loadProduct = async () => {
      setLoading(true);
      setLoadError('');
      setSelectedImage(0);
      try {
        const data = await getProduct(id);
        if (cancelled) return;
        if (!data) setLoadError('not-found');
        setProduct(data ?? null);
      } catch {
        if (!cancelled) { setProduct(null); setLoadError('failed'); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadProduct();
    return () => { cancelled = true; };
  }, [id, reloadNonce]);

  if (loading) {
    return <PageLoader message="Loading product details..." />;
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-bold text-gray-900">
          {loadError === 'not-found' ? 'Product not found.' : 'Could not load this product.'}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {loadError === 'not-found'
            ? 'It may have been removed from the shop.'
            : 'Please check your connection and try again.'}
        </p>
        <div className="mt-5 flex gap-3">
          {loadError !== 'not-found' && (
            <button type="button" onClick={() => setReloadNonce((n) => n + 1)}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
              Try Again
            </button>
          )}
          <Link href="/allproduct" className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-200">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const {
    id: productId, 
    name,
    brand,
    category,
    price,
    discountPrice,
    fullDescription,
    shortDescription,
    images = [],
    isAvailable,
    sku,
    stock,
    specifications = {},
  } = product;

  const hasDiscount = discountPrice && discountPrice > 0;
  const discountPercentage = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 p-6 sm:p-10">
          
          {/* Left Column: Product Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
              {images?.[selectedImage] ?? images?.[0] ? (
                <Image
                  src={images[selectedImage] ?? images[0]}
                  alt={name || 'Product Image'}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform hover:scale-105 duration-300"
                  priority
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No Image Available
                </div>
              )}
              {hasDiscount && (
                <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                  {discountPercentage}% OFF
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img: string, idx: number) => (
                  <button key={idx} type="button" onClick={() => setSelectedImage(idx)}
                    aria-label={`Show image ${idx + 1} of ${images.length}`}
                    aria-pressed={selectedImage === idx}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition ${
                      selectedImage === idx ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <Image src={img} alt="" fill unoptimized loading="lazy" sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Details & Actions */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                <span className="bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md font-semibold">
                  {category}
                </span>
                <span>SKU: {sku ?? '—'}</span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                  {name}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Brand: <span className="font-semibold text-gray-700">{brand ?? '—'}</span>
                </p>
              </div>

              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-3xl font-extrabold text-gray-900">
                  ৳{(hasDiscount ? discountPrice : price)?.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-gray-400 line-through">
                    ৳{price?.toLocaleString()}
                  </span>
                )}
              </div>

              <p className="text-gray-600 text-sm leading-relaxed border-t border-b border-gray-100 py-3">
                {shortDescription}
              </p>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 font-medium">
                  {isAvailable && (stock ?? 0) > 0 ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-green-600">In Stock ({stock ?? 0} available)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-red-500">Out of Stock</span>
                    </>
                  )}
                </div>
              </div>

              {/* Purchase Component Call */}
              <AddToCartButton
                productId={productId ?? ''}
                stock={stock ?? 0}
                isAvailable={isAvailable ?? false}
                productName={name ?? 'Unknown Product'}
                productPrice={price ?? 0}
                productDiscountPrice={discountPrice ?? undefined}
                productImages={images ?? []}
                isPreorder={product.isPreorder}
              />
              {isAvailable && ((stock ?? 0) > 0 || product.isPreorder) && (
                <WishlistButton productId={productId ?? ''} productName={name} variant="full" />
              )}

            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span>100% Authentic Product</span>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-500" />
                <span>Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Full Description & Specifications */}
        <div className="border-t border-gray-100 bg-gray-50/50 p-6 sm:p-10 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">Product Description</h3>
            <div className="prose prose-sm text-gray-600 leading-relaxed max-w-none">
              {fullDescription}
            </div>
          </div>

          {Object.keys(specifications ?? {}).length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Specifications</h3>
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden max-w-2xl">
                <table className="w-full text-sm text-left">
                  <tbody>
                    {Object.entries(specifications ?? {}).map(([key, value], idx) => (
                      <tr
                        key={key}
                        className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                      >
                        <td className="px-4 py-3 font-medium text-gray-700 capitalize border-b border-gray-100">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </td>
                        <td className="px-4 py-3 text-gray-600 border-b border-gray-100">
                          {String(value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Reviews section */}
        <ReviewsSection productId={productId ?? ''} reviews={product?.reviews ?? []} avgRating={product?.avgRating ?? null} />
      </div>
    </div>
  );
};

export default SingleProduct;