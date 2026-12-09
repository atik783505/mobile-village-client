'use client';

import { useEffect, useState } from 'react';
import CartView from '@/components/AllCart';
import { getCartAction } from '@/lib/api/cart';
import { CartData } from '@/types';
import { useSession } from '@/lib/auth-client';
import Spinner from '@/components/ui/Spinner';
import { useAdminRedirect, AdminNoticeCard } from '@/components/AdminRedirect';

export default function CartPage() {
  const { blocked: isAdmin } = useAdminRedirect();
  const { data: session, isPending } = useSession();
  const [serverCart, setServerCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending || isAdmin) return;

    const loadCart = async () => {
      // Guest — serverCart null, localStorage theke dekhabe
      if (!session?.user) {
        console.log('[CartPage] Guest mode — using localStorage');
        setServerCart(null);
        setLoading(false);
        return;
      }

      // Logged-in — server cart fetch koro
      try {
        const res = await getCartAction();
        if (res.success && res.data) {
          const raw = res.data as CartData;
          setServerCart({
            ...raw,
            items: raw.items?.filter((item: any) => item.product != null) ?? [],
          });
          console.log('[CartPage] Loaded server cart');
        } else {
          setServerCart(null);
        }
      } catch (err) {
        console.log('[CartPage] Failed to load server cart:', err);
        setServerCart(null);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [session, isPending, isAdmin]);

  if (isAdmin) return <AdminNoticeCard />;

  if (loading || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" color="emerald" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <CartView serverCart={serverCart} />
    </div>
  );
}
