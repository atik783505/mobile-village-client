'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { getGuestCart, getGuestCartForSync, clearGuestCart, GuestCartItem } from '@/lib/guest-cart';
import { createOrderAction, createGuestOrderAction } from '@/lib/actions/order';
import { CartData, CartItem } from '@/types';
import Spinner from '@/components/ui/Spinner';
import { Package, ShoppingBag, CheckCircle2, MapPin, Phone, User, CreditCard } from 'lucide-react';
import { ADMIN_NOTICE } from '@/lib/role-client';
import { friendlyError } from '@/lib/friendly-error';
import { syncCartAction } from '@/lib/actions/cart';
import { getCartAction } from '@/lib/api/cart';
import { isValidBdPhone, BD_PHONE_ERROR } from '@/lib/phone';

type DisplayItem = {
  productId: string;
  quantity: number;
  name: string;
  price: number;
  discountPrice?: number | null;
  image?: string;
};

interface CheckoutClientProps {
  serverCart: CartData | null;
}

export default function CheckoutClient({ serverCart }: CheckoutClientProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [items, setItems] = useState<DisplayItem[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<{ id: string; totalPrice: number } | null>(null);

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    shippingAddress: '',
    paymentMethod: 'COD',
    couponCode: '',
    deliveryArea: 'INSIDE_DHAKA',
  });
  const [couponStatus, setCouponStatus] = useState<{ ok: boolean; msg: string; discountAmount: number; code: string; subtotal: number } | null>(null);
  const syncAttempted = useRef(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const toDisplay = (cart: CartData | null): DisplayItem[] =>
    (cart?.items ?? [])
      .filter((i: CartItem) => i.product != null)
      .map((i: CartItem) => ({
        productId: i.product.id,
        quantity: i.quantity,
        name: i.product.name,
        price: i.product.price,
        discountPrice: i.product.discountPrice,
        image: i.product.images?.[0],
      }));

  // Load items — logged-in: server cart (after syncing any guest cart),
  // guest: localStorage. Also prefill phone/address from profile extras.
  useEffect(() => {
    if (isPending) return;
    let cancelled = false;

    try {
      const extras = JSON.parse(localStorage.getItem('mv_profile_extras') || '{}');
      if (extras.phone || extras.address) {
        setForm((prev) => ({
          ...prev,
          phone: prev.phone || extras.phone || '',
          shippingAddress: prev.shippingAddress || extras.address || '',
        }));
      }
    } catch { /* ignore */ }

    if (session?.user) {
      setForm((prev) => ({ ...prev, customerName: prev.customerName || session.user.name || '' }));
      const guestItems = getGuestCartForSync();
      if (guestItems.length > 0 && !syncAttempted.current) {
        // Arrived at checkout signed-in with a guest cart (e.g. signed in
        // from the checkout nudge) — merge it into the DB cart first,
        // otherwise those items would silently be left out of the order.
        syncAttempted.current = true;
        (async () => {
          const res = await syncCartAction(guestItems);
          if (cancelled) return;
          if (res.success) {
            clearGuestCart();
            const fresh = await getCartAction();
            if (cancelled) return;
            setItems(toDisplay(fresh.success ? (fresh.data as CartData) : serverCart));
          } else {
            // Keep guest items visible and let submit retry the sync.
            setError('Your guest cart could not be merged yet. We will retry when you place the order.');
            const merged = toDisplay(serverCart);
            for (const g of getGuestCart()) {
              if (!merged.some((m) => m.productId === g.productId)) {
                merged.push({ productId: g.productId, quantity: g.quantity, name: g.product.name,
                  price: g.product.price, discountPrice: g.product.discountPrice, image: g.product.images?.[0] });
              }
            }
            setItems(merged);
          }
          setReady(true);
        })();
        return () => { cancelled = true; };
      }
      setItems(toDisplay(serverCart));
    } else {
      // Guest — localStorage theke poro
      const guestItems = getGuestCart();
      setItems(
        guestItems.map((i: GuestCartItem) => ({
          productId: i.productId,
          quantity: i.quantity,
          name: i.product.name,
          price: i.product.price,
          discountPrice: i.product.discountPrice,
          image: i.product.images?.[0],
        }))
      );
    }
    setReady(true);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending, serverCart]);

  const subtotal = items.reduce((sum, i) => {
    return sum + (i.discountPrice ?? i.price) * i.quantity;
  }, 0);
  const shippingFee = subtotal > 0 ? (form.deliveryArea === 'OUTSIDE_DHAKA' ? 120 : 60) : 0;
  const discount    = couponStatus?.ok ? couponStatus.discountAmount : 0;
  const total       = subtotal + shippingFee - discount;

  // An applied discount is only valid for the exact code + subtotal it was
  // validated against; any item change clears it (re-apply to revalidate).
  useEffect(() => {
    if (couponStatus?.ok && couponStatus.subtotal !== subtotal) {
      setCouponStatus(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const applyCoupon = async () => {
    if (!form.couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const res = await fetch(`${baseUrl}/api/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.couponCode.trim(), subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCouponStatus({ ok: true, msg: `${data.data.discountPct}% off applied!`, discountAmount: data.data.discountAmount, code: form.couponCode.trim(), subtotal });
      } else {
        setCouponStatus({ ok: false, msg: friendlyError(data.message, 'Invalid coupon.'), discountAmount: 0, code: form.couponCode.trim(), subtotal });
      }
    } catch {
      setCouponStatus({ ok: false, msg: 'Failed to validate coupon.', discountAmount: 0, code: form.couponCode.trim(), subtotal });
    }
    setApplyingCoupon(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (e.target.name === 'couponCode') setCouponStatus(null);
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Only a coupon that was validated for this exact code is sent.
  const validCouponCode =
    couponStatus?.ok && couponStatus.code === form.couponCode.trim() && form.couponCode.trim()
      ? form.couponCode.trim()
      : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (items.length === 0) {
      setError('Your cart is empty.');
      setLoading(false);
      return;
    }

    if (!isValidBdPhone(form.phone)) {
      setError(BD_PHONE_ERROR);
      setLoading(false);
      return;
    }

    // Guest user এর name না থাকলে block
    if (!session?.user && !form.customerName.trim()) {
      setError('Please enter your full name.');
      setLoading(false);
      return;
    }

    let res;

    if (session?.user) {
      // Retry guest-cart merge if it failed on arrival; never place an
      // order that silently drops guest items.
      const pendingGuest = getGuestCartForSync();
      if (pendingGuest.length > 0) {
        const sync = await syncCartAction(pendingGuest);
        if (!sync.success) {
          setError('Your guest cart could not be merged. Please try again.');
          setLoading(false);
          return;
        }
        clearGuestCart();
      }
      // Logged-in: server DB cart theke order — items পাঠাতে হয় না
      res = await createOrderAction({
        shippingAddress: form.shippingAddress,
        phone: form.phone,
        paymentMethod: 'COD',
        couponCode: validCouponCode,
        deliveryArea: form.deliveryArea as 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA',
      } as any);
    } else {
      // Guest: localStorage items body te pathano
      const guestItems = getGuestCartForSync();
      if (guestItems.length === 0) {
        setError('Your cart is empty.');
        setLoading(false);
        return;
      }
      res = await createGuestOrderAction({
        customerName: form.customerName,
        shippingAddress: form.shippingAddress,
        phone: form.phone,
        paymentMethod: 'COD',
        couponCode: validCouponCode,
        deliveryArea: form.deliveryArea as 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA',
        items: guestItems,
      } as any);
    }

    setLoading(false);

    if (!res.success) {
      setError(friendlyError(res.message, 'Order failed. Please try again.'));
      return;
    }

    // Success — guest cart clear koro; remember phone/address for next time
    if (!session?.user) {
      clearGuestCart();
    }
    try {
      localStorage.setItem('mv_profile_extras', JSON.stringify({
        phone: form.phone.trim(), address: form.shippingAddress.trim(),
      }));
    } catch { /* ignore */ }

    setPlacedOrder({
      id: (res.data as any)?.id ?? '',
      totalPrice: (res.data as any)?.totalPrice ?? total,
    });
    setSuccess(true);
  };

  if (!ready || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" color="emerald" />
      </div>
    );
  }

  // Admin checkout করতে পারবে না
  const isAdmin = (session?.user as any)?.role === 'admin';
  if (isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center max-w-md w-full">
          <p className="text-sm font-semibold text-gray-700 mb-2">Admin Account</p>
          <p className="text-sm text-gray-500 mb-6">{ADMIN_NOTICE}</p>
          <Link href="/dashboard" className="text-sm font-medium text-emerald-600 hover:underline">
            Go to Admin Dashboard →
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center max-w-md w-full space-y-5">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Order Placed!</h2>
            <p className="text-sm text-gray-500">
              Thank you{form.customerName ? `, ${form.customerName}` : ''}! We'll process your order shortly.
            </p>
          </div>

          {/* Order details */}
          {placedOrder?.id && (
            <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Order ID</span>
                <span className="font-mono font-semibold text-gray-900 text-xs">
                  #{placedOrder.id.slice(-10).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total</span>
                <span className="font-bold text-emerald-600">৳{placedOrder.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Payment</span>
                <span className="text-gray-700">Cash on Delivery</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Contact</span>
                <span className="text-gray-700">{form.phone}</span>
              </div>
            </div>
          )}

          {/* Guest: sign-in nudge */}
          {!session?.user && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 text-left">
              <p className="font-semibold mb-1">Want to track this order?</p>
              <p className="text-xs text-amber-700 mb-2">
                Ei order code-ta save kore rakho — phone number + code diye login charai /track-order page-e status dekhte parba.
              </p>
              <Link
                href="/track-order"
                className="text-xs font-semibold text-amber-900 underline mr-3"
              >
                Track This Order
              </Link>
              <Link href="/signin" className="text-xs font-semibold text-amber-900 underline">
                Sign In
              </Link>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            {session?.user && (
              <Link
                href="/dashboard/user/orders"
                className="flex-1 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition text-center"
              >
                View Orders
              </Link>
            )}
            <Link
              href="/allproduct"
              className="flex-1 py-2.5 bg-gray-100 text-gray-900 text-sm font-semibold rounded-xl hover:bg-gray-200 transition text-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <ShoppingBag className="w-12 h-12 text-gray-300 mb-3" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-sm text-gray-500 mb-6">Add some products before checking out.</p>
        <Link
          href="/allproduct"
          className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-7">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Shipping form */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-500" />
                Shipping Information
              </h2>

              {/* Customer name — only show for guest */}
              {!session?.user && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Full Name
                    </span>
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Phone Number
                  </span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Shipping Address
                  </span>
                </label>
                <textarea
                  name="shippingAddress"
                  value={form.shippingAddress}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="House #, Road #, Area, City"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Area</label>
                <select name="deliveryArea" value={form.deliveryArea} onChange={handleChange} aria-label="Delivery area" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                  <option value="INSIDE_DHAKA">Inside Dhaka — ৳60</option>
                  <option value="OUTSIDE_DHAKA">Outside Dhaka — ৳120</option>
                </select>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-500" />
                Payment Method
              </h2>

              {/* COD only — per client requirement */}
              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/60">
                <div className="w-4 h-4 rounded-full border-2 border-emerald-500 flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Cash on Delivery</p>
                  <p className="text-xs text-gray-400">Pay when you receive your order</p>
                </div>
              </div>

              {/* Coupon code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code (optional)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="couponCode"
                    value={form.couponCode}
                    onChange={handleChange}
                    placeholder="Enter coupon code"
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 uppercase transition-all"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={applyingCoupon || !form.couponCode.trim()}
                    className="px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors"
                  >
                    {applyingCoupon ? 'Checking…' : 'Apply'}
                  </button>
                </div>
                {couponStatus && (
                  <p className={`mt-1.5 text-xs font-medium ${couponStatus.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                    {couponStatus.msg}
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Spinner size="sm" color="white" />
                  Placing Order…
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Place Order · ৳{total.toLocaleString()}
                </>
              )}
            </button>
          </form>

          {/* Order summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="text-sm font-bold text-gray-900">
                  Order Summary ({items.length} item{items.length !== 1 ? 's' : ''})
                </h2>
              </div>

              <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                {items.map((item) => {
                  const price = item.discountPrice ?? item.price;
                  return (
                    <div key={item.productId} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={48}
                            height={48}
                            loading="lazy"
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{item.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">× {item.quantity}</p>
                      </div>
                      <p className="text-xs font-bold text-gray-900 shrink-0">
                        ৳{(price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="px-5 py-4 bg-gray-50/50 space-y-2.5">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery ({form.deliveryArea === 'OUTSIDE_DHAKA' ? 'Outside Dhaka' : 'Inside Dhaka'})</span>
                  <span className="font-semibold">৳{shippingFee}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">-৳{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-100 pt-2.5">
                  <span>Total</span>
                  <span className="text-emerald-600">৳{total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Guest sign-in nudge */}
            {!session?.user && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">Want to track your order?</p>
                <p className="text-xs text-amber-700 mb-3">
                  Sign in to view your order history and get updates.
                </p>
                <Link
                  href="/signin?callbackUrl=/checkout"
                  className="inline-block text-xs font-semibold text-amber-900 underline"
                >
                  Sign In →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
