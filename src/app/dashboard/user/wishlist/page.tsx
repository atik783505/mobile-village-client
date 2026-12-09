import { getWishlistAction } from '@/lib/actions/wishlist';
import { unstable_noStore as noStore } from 'next/cache';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, TrendingDown, Package } from 'lucide-react';
import WishlistRemoveButton from './WishlistRemoveButton';

interface WishlistItem {
  id: string;
  productId: string;
  hasPriceDrop: boolean;
  notifyOnRestock: boolean;
  isOutOfStock: boolean;
  product: {
    id: string;
    name: string;
    price: number;
    discountPrice: number | null;
    images: string[];
    category: string;
    stock: number;
    isPreorder: boolean;
  };
}

export default async function WishlistPage() {
  noStore();
  const res = await getWishlistAction();
  const items: WishlistItem[] = res.success ? (res.data as WishlistItem[] ?? []) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wishlist</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} saved item{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <Heart className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">Your wishlist is empty.</p>
          <Link href="/allproduct" className="mt-3 inline-block text-sm font-semibold text-emerald-600 hover:underline">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const { product, hasPriceDrop } = item;
            const price = product.discountPrice ?? product.price;
            const image = product.images?.[0];
            const outOfStock = product.stock <= 0 && !product.isPreorder;

            return (
              <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                {/* Price drop banner */}
                {hasPriceDrop && (
                  <div className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 border-b border-emerald-100 text-xs font-semibold text-emerald-700">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Price dropped!
                  </div>
                )}

                <div className="relative h-44 bg-gray-100 overflow-hidden">
                  {image ? (
                    <Image src={image} alt={product.name} fill unoptimized loading="lazy" sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="w-8 h-8 text-gray-300" />
                    </div>
                  )}
                  {product.isPreorder && (
                    <span className="absolute top-2 left-2 bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Pre-order
                    </span>
                  )}
                  {outOfStock && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-white/90 text-xs font-bold text-gray-700 px-3 py-1 rounded-lg">Out of Stock</span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {product.category}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-gray-900 line-clamp-2">{product.name}</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-gray-900">৳{price.toLocaleString()}</span>
                      {product.discountPrice && (
                        <span className="text-xs text-gray-400 line-through">৳{product.price.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/allproduct/${product.id}`}
                      className="flex-1 py-2 text-center text-xs font-semibold bg-gray-900 text-white rounded-xl hover:bg-emerald-600 transition-colors"
                    >
                      View Product
                    </Link>
                    <WishlistRemoveButton
                      productId={item.productId}
                      notifyOnRestock={item.notifyOnRestock}
                      isOutOfStock={item.isOutOfStock}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
