'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Loader2, XCircle } from 'lucide-react';
import { cancelOrderAction } from '@/lib/actions/order';

// Customer cancel — only rendered for PENDING/PREORDER orders.
export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  async function confirmCancel() {
    if (busy) return;
    setBusy(true);
    const res = await cancelOrderAction(orderId, reason.trim() || undefined);
    setBusy(false);
    if (res.success) {
      toast.success('Order cancel hoyeche ✓');
      setOpen(false);
      router.refresh();
    } else {
      toast.error(res.message || 'Cancel kora jayni. Abar try korun.');
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition-colors"
      >
        <XCircle className="w-3.5 h-3.5" /> Cancel Order
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!busy) setOpen(false); }}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-gray-900">Order cancel korben?</h3>
            <p className="text-sm text-gray-500 mt-1">
              Cancel korle order-ti bondho hoye jabe. Cash on Delivery, tai taka ferot-er bepar nai.
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Karon (optional) — jemon: vul kore order korechi"
              className="mt-3 w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-red-300 resize-none"
            />
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => setOpen(false)}
                className="flex-1 text-sm font-semibold text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 disabled:opacity-50"
              >
                Na, thak
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={confirmCancel}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-red-600 px-4 py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-60"
              >
                {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Cancelling…</> : 'Ha, Cancel Korun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
