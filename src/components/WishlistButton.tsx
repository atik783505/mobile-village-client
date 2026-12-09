'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Loader2, Check } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { addToWishlistAction } from '@/lib/actions/wishlist';
import { friendlyError } from '@/lib/friendly-error';

// Customer-only wishlist button (admins never see it; guests are sent to
// sign in and back). variant="icon" for cards, "full" for the detail page.
export default function WishlistButton({
  productId,
  productName,
  variant = 'icon',
}: {
  productId: string;
  productName?: string;
  variant?: 'icon' | 'full';
}) {
  const { data: session, isPending } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin';
  const [state, setState] = useState<'idle' | 'adding' | 'added' | 'error'>('idle');
  const [error, setError] = useState('');

  if (isPending || isAdmin || !productId) return null;

  const iconCls = variant === 'icon' ? 'h-4 w-4' : 'h-4 w-4';
  const label = state === 'added' ? 'Saved to Wishlist' : 'Save to Wishlist';

  if (!session?.user) {
    const href = `/signin?callbackUrl=${encodeURIComponent(`/allproduct/${productId}`)}`;
    return variant === 'icon' ? (
      <Link href={href} aria-label={`Sign in to save ${productName ?? 'this product'} to your wishlist`}
        title="Sign in to save to wishlist"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:text-rose-600">
        <Heart className={iconCls} />
      </Link>
    ) : (
      <Link href={href}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-rose-50 hover:text-rose-600">
        <Heart className={iconCls} /> Sign in to Save to Wishlist
      </Link>
    );
  }

  const add = async () => {
    if (state === 'adding' || state === 'added') return;
    setState('adding'); setError('');
    const res = await addToWishlistAction(productId, false);
    if (res.success) {
      setState('added');
    } else {
      setState('error');
      setError(friendlyError(res.message, 'Could not save to wishlist.'));
    }
  };

  if (variant === 'icon') {
    return (
      <button type="button" onClick={add} disabled={state === 'adding'}
        aria-label={label} title={state === 'error' ? error : label}
        className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm ring-1 transition disabled:opacity-60 ${
          state === 'added'
            ? 'bg-rose-500 text-white ring-rose-500'
            : 'bg-white/95 text-slate-600 ring-slate-200 hover:text-rose-600'
        }`}>
        {state === 'adding' ? <Loader2 className={`${iconCls} animate-spin`} />
          : state === 'added' ? <Check className={iconCls} />
          : <Heart className={iconCls} fill={state === 'added' ? 'currentColor' : 'none'} />}
      </button>
    );
  }

  return (
    <div className="space-y-1.5">
      <button type="button" onClick={add} disabled={state === 'adding' || state === 'added'}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-6 py-2.5 text-sm font-medium transition disabled:opacity-70 ${
          state === 'added'
            ? 'border-rose-200 bg-rose-50 text-rose-600'
            : 'border-gray-200 text-gray-700 hover:bg-rose-50 hover:text-rose-600'
        }`}>
        {state === 'adding' ? <Loader2 className={`${iconCls} animate-spin`} />
          : state === 'added' ? <Check className={iconCls} />
          : <Heart className={iconCls} />}
        {state === 'adding' ? 'Saving…' : label}
      </button>
      {state === 'error' && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
