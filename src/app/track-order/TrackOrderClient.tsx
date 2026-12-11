'use client';

import { useState, type FormEvent } from 'react';
import { PackageSearch, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { trackGuestOrderAction, type TrackedOrder } from '@/lib/actions/order';
import { normalizeBdPhone, BD_PHONE_ERROR } from '@/lib/phone';
import OrderStatusHistory, { formatHistoryDate } from '@/components/OrderStatusHistory';

const LABELS: Record<string, string> = {
  PENDING: 'Order received', CONFIRMED: 'Confirmed', PACKED: 'Packed',
  SHIPPED: 'Shipped', DELIVERED: 'Delivered', CANCELLED: 'Cancelled', PREORDER: 'Pre-order',
};

export default function TrackOrderClient() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(''); setOrder(null);
    const normalized = normalizeBdPhone(phone);
    if (!normalized) { setError(BD_PHONE_ERROR); return; }
    if (code.trim().length < 6) { setError('Order code din — order korar por je code dekhiyechilo seta.'); return; }
    setLoading(true);
    const res = await trackGuestOrderAction(normalized, code.trim());
    setLoading(false);
    if (res.success && res.data) setOrder(res.data);
    else setError(res.message || 'Order pawa jay ni. Phone + code check korun.');
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto w-full max-w-xl space-y-6">
        <div className="text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Track Your Order</h1>
          <p className="text-sm text-gray-500">Login charai — order-er phone number + order code din.</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Mobile number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel"
              placeholder="01712345678" className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Order code</label>
            <input value={code} onChange={(e) => setCode(e.target.value)}
              placeholder="Jemon: A1B2C3D4E5" className="w-full rounded-xl border border-gray-300 px-4 py-3 font-mono uppercase outline-none focus:border-emerald-500" />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Khujchi…' : 'Order Dekhun'}
          </button>
        </form>

        {order && (
          <div className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold">#{order.code}</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                {LABELS[order.status] ?? order.status}
              </span>
            </div>
            <p className="text-sm text-gray-600">{order.estimate}</p>

            {order.status !== 'CANCELLED' && (
              <ol className="space-y-3">
                {order.timeline.map((s) => (
                  <li key={s.status} className="flex items-center gap-3 text-sm">
                    {s.done
                      ? <CheckCircle2 className={`h-5 w-5 ${s.current ? 'text-emerald-600' : 'text-emerald-400'}`} />
                      : <Circle className="h-5 w-5 text-gray-300" />}
                    <span className={s.done ? 'font-medium text-gray-900' : 'text-gray-400'}>
                      {LABELS[s.status]}
                      {s.at && <span className="ml-2 text-xs font-normal text-emerald-600">{formatHistoryDate(s.at)}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}

            {order.history && order.history.length > 0 && (
              <div className="border-t border-gray-100 pt-4">
                <OrderStatusHistory
                  history={order.history.map((h, i) => ({ ...h, id: `track-${i}`, orderId: order.code }))}
                />
              </div>
            )}
            <div className="space-y-2 border-t border-gray-100 pt-4">
              {order.items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-700">{i.name} × {i.quantity}</span>
                  <span className="font-medium">৳{(i.price * i.quantity).toLocaleString()}</span>
                </div>
              ))}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Discount</span><span>−৳{order.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-2 font-bold">
                <span>Total ({order.paymentMethod})</span><span>৳{order.totalPrice.toLocaleString()}</span>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              {order.customerName} · {order.phone} · {order.maskedAddress}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
