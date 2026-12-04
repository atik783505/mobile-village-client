'use client';

import { useState } from 'react';
import { Trash2, Bell, BellOff } from 'lucide-react';
import { removeFromWishlistAction, toggleRestockNotifyAction } from '@/lib/actions/wishlist';
import { useRouter } from 'next/navigation';
import Spinner from '@/components/ui/Spinner';

interface Props {
  productId: string;
  notifyOnRestock: boolean;
  isOutOfStock: boolean;
}

export default function WishlistItemActions({ productId, notifyOnRestock, isOutOfStock }: Props) {
  const [removeLoading,  setRemoveLoading]  = useState(false);
  const [notifyLoading,  setNotifyLoading]  = useState(false);
  const [localNotify,    setLocalNotify]    = useState(notifyOnRestock);
  const router = useRouter();

  const handleRemove = async () => {
    setRemoveLoading(true);
    await removeFromWishlistAction(productId);
    router.refresh();
    setRemoveLoading(false);
  };

  const handleToggleNotify = async () => {
    setNotifyLoading(true);
    const res = await toggleRestockNotifyAction(productId);
    if (res.success) setLocalNotify(!localNotify);
    setNotifyLoading(false);
  };

  return (
    <div className="flex gap-2">
      {/* Notify toggle — only relevant when out of stock */}
      {isOutOfStock && (
        <button
          onClick={handleToggleNotify}
          disabled={notifyLoading}
          title={localNotify ? 'Turn off notification' : 'Notify when back in stock'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
            localNotify
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          } disabled:opacity-60`}
        >
          {notifyLoading ? (
            <Spinner size="sm" color={localNotify ? 'red' : 'gray'} />
          ) : localNotify ? (
            <Bell className="w-3.5 h-3.5" />
          ) : (
            <BellOff className="w-3.5 h-3.5" />
          )}
          {localNotify ? 'Notifying' : 'Notify me'}
        </button>
      )}

      <button
        onClick={handleRemove}
        disabled={removeLoading}
        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors disabled:opacity-60"
        title="Remove from wishlist"
      >
        {removeLoading ? <Spinner size="sm" color="red" /> : <Trash2 className="w-4 h-4" />}
      </button>
    </div>
  );
}
