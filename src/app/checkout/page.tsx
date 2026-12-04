'use client';

import { useEffect, useState } from 'react';
import CheckoutClient from './CheckoutClient';
import { getCartAction } from '@/lib/api/cart';
import { CartData } from '@/types';
import { useSession } from '@/lib/auth-client';
import Spinner from '@/components/ui/Spinner';

export default function CheckoutPage() {
  const { data: session, isPending } = useSession();
  const [serverCart, setServerCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending) return;

    const loadCart = async () => {
      // Guest — serverCart null, localStorage theke nebe
      if (!session?.user) {
        console.log('[CheckoutPage] Guest mode — using localStorage');
        setServerCart(null);
        setLoading(false);
        return;
      }

      // Logged-in — server cart
      try {
        const res = await getCartAction();
        if (res.success && res.data) {
          const raw = res.data as CartData;
          setServerCart({
            ...raw,
            items: raw.items?.filter((i: any) => i.product != null) ?? [],
          });
          console.log('[CheckoutPage] Loaded server cart');
        } else {
          setServerCart(null);
        }
      } catch (err) {
        console.log('[CheckoutPage] Failed to load server cart:', err);
        setServerCart(null);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [session, isPending]);

  if (loading || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" color="emerald" />
      </div>
    );
  }

  return <CheckoutClient serverCart={serverCart} />;
}
