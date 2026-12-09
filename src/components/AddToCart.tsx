'use client';

import React, { useState } from 'react';
import { ShoppingBag, ShoppingCart, Loader2, Bell, BellOff, Heart } from 'lucide-react';
import { addToCartAction } from '@/lib/actions/cart';
import { addToWishlistAction } from '@/lib/actions/wishlist';
import { AddToCartButtonProps } from '@/types';
import { useSession } from '@/lib/auth-client';
import { addToGuestCart, notifyCartOptimistic } from '@/lib/guest-cart';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { ADMIN_NOTICE } from '@/lib/role-client';
import { friendlyError } from '@/lib/friendly-error';

export default function AddToCartButton({
  productId,
  stock,
  isAvailable,
  productName,
  productPrice,
  productDiscountPrice,
  productImages,
  isPreorder,
}: AddToCartButtonProps) {
  const [quantity, setQuantity]       = useState(1);
  const [loadingCart, setLoadingCart] = useState(false);
  const [addedCart, setAddedCart] = useState(false);
  const [loadingBuy, setLoadingBuy]   = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notified, setNotified]       = useState(false);

  const { data: session } = useSession();
  const user    = session?.user as { role?: string } | undefined;
  const isAdmin = user?.role === 'admin';

  // Pre-order items can be ordered before stock arrives.
  const isOutOfStock = !isAvailable || (stock <= 0 && !isPreorder);

  // Admin cannot purchase
  if (isAdmin) {
    return (
      <div className="pt-4 space-y-3">
        <p className="text-sm text-gray-500 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center">
          {ADMIN_NOTICE}
        </p>
        <Link href="/dashboard" className="block text-center text-sm font-semibold text-emerald-600 hover:underline">
          Go to Admin Dashboard →
        </Link>
      </div>
    );
  }

  // ─── Out of Stock UI ─────────────────────────────────────────────────────────
  if (isOutOfStock) {
    const handleNotify = async () => {
      if (!session?.user) return; // redirect to signin via UI below
      setNotifyLoading(true);
      const res = await addToWishlistAction(productId, true); // notifyOnRestock = true
      if (res.success) setNotified(true);
      else alert(friendlyError(res.message, 'Request save kora jayni. Abar try korun.'));
      setNotifyLoading(false);
    };

    return (
      <div className="pt-4 space-y-3">
        <p className="text-sm font-semibold text-red-500 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          Out of Stock
        </p>

        {session?.user ? (
          notified ? (
            <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium">
              <Bell className="w-4 h-4 shrink-0" />
              Request saved. The shop will contact you if this comes back in stock — this is not a guarantee.
            </div>
          ) : (
            <button
              onClick={handleNotify}
              disabled={notifyLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-sm transition duration-200 disabled:opacity-60"
            >
              {notifyLoading
                ? <Loader2 className="w-5 h-5 animate-spin" />
                : <Bell className="w-5 h-5" />}
              {notifyLoading ? 'Saving…' : 'Request Restock Alert'}
            </button>
          )
        ) : (
          <Link
            href={`/signin?callbackUrl=/allproduct/${productId}`}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-sm transition duration-200"
          >
            <Bell className="w-5 h-5" />
            Sign in to Request a Restock Alert
          </Link>
        )}

        {/* Add to wishlist anyway */}
        {session?.user && !notified && (
          <button
            onClick={async () => {
              const res = await addToWishlistAction(productId, false);
              alert(res.success ? 'Saved to your wishlist.' : friendlyError(res.message, 'Could not save to wishlist.'));
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-6 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-xl transition duration-200"
          >
            <Heart className="w-4 h-4" />
            Save to Wishlist
          </button>
        )}
      </div>
    );
  }

  // ─── In Stock UI ─────────────────────────────────────────────────────────────
  const productDetails = {
    id: productId,
    name: productName,
    price: productPrice,
    discountPrice: productDiscountPrice ?? null,
    images: productImages,
    stock,
  };

  const handleAddToCart = async () => {
    if (loadingCart || addedCart) return;
    // Instant optimistic feedback; server call runs in background.
    setLoadingCart(true);
    toast.success('Cart-e add hoyeche ✓', { id: `cart-${productId}` });
    if (session?.user) notifyCartOptimistic(quantity);
    try {
      if (!session?.user) {
        addToGuestCart(productId, quantity, productDetails);
      } else {
        const res = await addToCartAction(productId, quantity);
        if (!res.success) throw new Error(friendlyError(res.message, 'Failed to add to cart.'));
        window.dispatchEvent(new Event('mv-cart-changed'));
      }
      setAddedCart(true);
      setTimeout(() => setAddedCart(false), 2000);
    } catch (error) {
      if (session?.user) notifyCartOptimistic(-quantity);
      toast.error(error instanceof Error ? error.message : 'Cart-e add kora jayni. Abar try korun.', { id: `cart-${productId}` });
    } finally {
      setLoadingCart(false);
    }
  };

  const handleBuyNow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoadingBuy(true);
      
      if (!session?.user) {
        // Guest — cart e add kore direct /allcart pathao (checkout korar jonno)
        addToGuestCart(productId, quantity, productDetails);
        window.location.href = '/allcart';
        return;
      }

      const res = await addToCartAction(productId, quantity);
      if (res.success) {
        window.location.href = '/allcart';
      } else {
        alert(friendlyError(res.message, 'Could not proceed to checkout.'));
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong.');
    } finally {
      setLoadingBuy(false);
    }
  };

  return (
    <form onSubmit={handleBuyNow} className="pt-4 space-y-4">
      <div className="flex items-center gap-4">
        <label htmlFor="quantity" className="text-sm font-semibold text-gray-700">
          Quantity:
        </label>
        <input
          type="number"
          id="quantity"
          name="quantity"
          min="1"
          max={stock > 0 ? stock : 99}
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="w-20 rounded-lg border border-gray-300 py-2 px-3 text-center text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loadingCart || addedCart}
          aria-live="polite"
          className={`w-full flex items-center justify-center gap-2 text-white font-semibold py-3 px-6 rounded-xl shadow-sm transition duration-200 disabled:opacity-80 ${addedCart ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {loadingCart ? <Loader2 className="w-5 h-5 animate-spin" /> : addedCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
          {loadingCart ? 'Adding…' : addedCart ? 'Added ✓' : isPreorder && stock <= 0 ? 'Pre-order' : 'Add to Cart'}
        </button>

        <button
          type="submit"
          disabled={loadingBuy}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm transition duration-200 disabled:opacity-60"
        >
          {loadingBuy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingBag className="w-5 h-5" />}
          {loadingBuy ? 'Processing...' : isPreorder && stock <= 0 ? 'Pre-order Now' : 'Buy Now'}
        </button>
      </div>
    </form>
  );
}
