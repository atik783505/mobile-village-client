'use client';

import React, { useState } from 'react';
import { ShoppingBag, ShoppingCart, Loader2, Bell, BellOff, Heart } from 'lucide-react';
import { addToCartAction } from '@/lib/actions/cart';
import { addToWishlistAction } from '@/lib/actions/wishlist';
import { AddToCartButtonProps } from '@/types';
import { useSession } from '@/lib/auth-client';
import { addToGuestCart } from '@/lib/guest-cart';
import Link from 'next/link';

export default function AddToCartButton({
  productId,
  stock,
  isAvailable,
  productName,
  productPrice,
  productDiscountPrice,
  productImages,
}: AddToCartButtonProps) {
  const [quantity, setQuantity]       = useState(1);
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingBuy, setLoadingBuy]   = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notified, setNotified]       = useState(false);

  const { data: session } = useSession();
  const user    = session?.user as { role?: string } | undefined;
  const isAdmin = user?.role === 'admin';

  const isOutOfStock = !isAvailable || stock <= 0;

  // Admin cannot purchase
  if (isAdmin) {
    return (
      <div className="pt-4">
        <p className="text-sm text-gray-400 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center">
          Admin account দিয়ে purchase করা যাবে না।
        </p>
      </div>
    );
  }

  // ─── Out of Stock UI ─────────────────────────────────────────────────────────
  if (isOutOfStock) {
    const handleNotify = async () => {
      if (!session?.user) return; // redirect to signin via UI below
      setNotifyLoading(true);
      await addToWishlistAction(productId, true); // notifyOnRestock = true
      setNotified(true);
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
              You'll be notified when this is back in stock!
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
              {notifyLoading ? 'Saving…' : 'Notify Me When Back in Stock'}
            </button>
          )
        ) : (
          <Link
            href={`/signin?callbackUrl=/allproduct/${productId}`}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-sm transition duration-200"
          >
            <Bell className="w-5 h-5" />
            Sign in to Get Notified
          </Link>
        )}

        {/* Add to wishlist anyway */}
        {session?.user && !notified && (
          <button
            onClick={async () => {
              await addToWishlistAction(productId, false);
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
    try {
      setLoadingCart(true);
      if (!session?.user) {
        addToGuestCart(productId, quantity, productDetails);
        alert('Added to cart! Sign in to save your cart.');
        return;
      }
      const res = await addToCartAction(productId, quantity);
      if (res.success) {
        alert(res.message || 'Product added to cart successfully!');
      } else {
        alert(res.message || 'Failed to add to cart.');
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong.');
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
        alert(res.message || 'Could not proceed to checkout.');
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
          max={stock || 1}
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="w-20 rounded-lg border border-gray-300 py-2 px-3 text-center text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loadingCart}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm transition duration-200 disabled:opacity-60"
        >
          {loadingCart ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingCart className="w-5 h-5" />}
          {loadingCart ? 'Adding...' : 'Add to Cart'}
        </button>

        <button
          type="submit"
          disabled={loadingBuy}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm transition duration-200 disabled:opacity-60"
        >
          {loadingBuy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingBag className="w-5 h-5" />}
          {loadingBuy ? 'Processing...' : 'Buy Now'}
        </button>
      </div>
    </form>
  );
}
