'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Loader2, Check } from 'lucide-react';
import type { ProductData } from '@/types';
import { useSession } from '@/lib/auth-client';
import { addToCartAction } from '@/lib/actions/cart';
import { addToGuestCart, notifyCartOptimistic } from '@/lib/guest-cart';
import toast from 'react-hot-toast';
import { ADMIN_NOTICE } from '@/lib/role-client';
import WishlistButton from '@/components/WishlistButton';

export default function ProductCard({ product }: { product: ProductData }) {
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin';
  const [state, setState] = useState<'idle' | 'adding' | 'added'>('idle');
  const price = product.discountPrice ?? product.price;
  const hasDiscount = !!product.discountPrice && product.discountPrice < product.price;
  const off = hasDiscount ? Math.round(((product.price - product.discountPrice!) / product.price) * 100) : null;
  const stock = product.stock ?? 0;
  const out = stock <= 0 && !product.isPreorder;

  const add = async () => {
    if (!product.id || out || state !== 'idle' || isAdmin) return;
    setState('adding');
    toast.success('Cart-e add hoyeche ✓', { id: `cart-${product.id}` });
    if (session?.user) notifyCartOptimistic(1);
    try {
      if (!session?.user) {
        addToGuestCart(product.id, 1, {
          id: product.id, name: product.name, price: product.price,
          discountPrice: product.discountPrice ?? null, images: product.images ?? [], stock,
        });
      } else {
        const res = await addToCartAction(product.id, 1);
        if (!res.success) throw new Error(res.message || 'Failed');
        window.dispatchEvent(new Event('mv-cart-changed'));
      }
      setState('added');
      setTimeout(() => setState('idle'), 2000);
    } catch {
      if (session?.user) notifyCartOptimistic(-1);
      setState('idle');
      toast.error('Cart-e add kora jayni. Abar try korun.', { id: `cart-${product.id}` });
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-44 bg-slate-50">
      <Link href={`/allproduct/${product.id}`} className="relative block h-full">
        {product.images?.[0] ? (
          <Image src={product.images[0]} alt={product.name} fill unoptimized loading="lazy"
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">No Image</div>
        )}
        {off && <span className="absolute left-2.5 top-2.5 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">-{off}%</span>}
        {product.isPreorder && <span className="absolute right-2.5 top-2.5 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">Pre-order</span>}
        {out && <div className="absolute inset-0 flex items-center justify-center bg-black/40"><span className="rounded-lg bg-white/90 px-3 py-1 text-xs font-bold text-slate-700">Out of Stock</span></div>}
      </Link>
      {!isAdmin && (
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <WishlistButton productId={product.id ?? ''} productName={product.name} />
        </div>
      )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">{product.category}</span>
          <Link href={`/allproduct/${product.id}`}>
            <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 hover:text-emerald-700">{product.name}</h3>
          </Link>
          <p className="mt-1 text-xs text-slate-500">{out ? 'Out of stock' : stock > 0 && stock < 5 ? `Only ${stock} left` : 'In stock'}</p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div>
            <span className="text-base font-extrabold text-slate-900">৳{Number(price).toLocaleString()}</span>
            {hasDiscount && <span className="ml-1.5 text-xs text-slate-400 line-through">৳{Number(product.price).toLocaleString()}</span>}
          </div>
          {isAdmin ? (
            <span title={ADMIN_NOTICE} className="rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-semibold text-slate-500">
              Admin account
            </span>
          ) : (
            <button type="button" onClick={add} disabled={out || state !== 'idle'}
              aria-label={`Add ${product.name} to cart`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300">
              {state === 'adding' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : state === 'added' ? <Check className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
              {state === 'adding' ? 'Adding…' : state === 'added' ? 'Added ✓' : product.isPreorder && stock <= 0 ? 'Pre-order' : 'Add to Cart'}
            </button>
          )}
        </div>
        {isAdmin && <p className="text-[11px] text-slate-400">{ADMIN_NOTICE}</p>}
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-hidden="true">
      <div className="h-44 animate-pulse bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}
