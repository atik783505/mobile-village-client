'use client';

import { Fragment, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Order } from '@/types';
import { updateOrderStatusAction } from '@/lib/actions/order';
import { friendlyError } from '@/lib/friendly-error';
import { Package, ChevronDown, Search, CheckCircle2, XCircle } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';
import OrderStatusHistory from '@/components/OrderStatusHistory';

const STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'PREORDER'];

// Mirrors the server transition rules — the old free-form dropdown let
// admins pick e.g. PENDING -> DELIVERED, which the API rejects, and the
// failure was silently swallowed so fulfilment looked broken.
const NEXT_STATUS: Record<string, { status: string; label: string } | undefined> = {
  PREORDER:  { status: 'PENDING',   label: 'Confirm as Pending' },
  PENDING:   { status: 'CONFIRMED', label: 'Confirm Order' },
  CONFIRMED: { status: 'PACKED',    label: 'Mark Packed' },
  PACKED:    { status: 'SHIPPED',   label: 'Mark Shipped' },
  SHIPPED:   { status: 'DELIVERED', label: 'Mark Delivered' },
};
// SHIPPED/DELIVERED/CANCELLED cannot be cancelled (server rule).
const CANCELLABLE = new Set(['PREORDER', 'PENDING', 'CONFIRMED', 'PACKED']);

const statusColor: Record<string, string> = {
  PENDING:   'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PACKED:    'bg-cyan-100 text-cyan-700',
  SHIPPED:   'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700',
  PREORDER:  'bg-purple-100 text-purple-700',
};

export default function AdminOrdersClient({
  initialOrders,
  loadError,
}: {
  initialOrders: Order[];
  loadError?: string;
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState(loadError ? friendlyError(loadError, 'Orders load kora jayni. Page refresh korun.') : '');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [historyId, setHistoryId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.phone.includes(search);
    const matchStatus = filterStatus === 'ALL' || o.orderStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (order: Order, newStatus: string) => {
    if (updatingId) return;
    if (
      newStatus === 'CANCELLED' &&
      !window.confirm(
        `Order #${order.id.slice(-8).toUpperCase()} cancel korte chan? Stock ferot deya hobe.`,
      )
    ) {
      return;
    }
    setUpdatingId(order.id);
    setError('');
    setSuccess('');
    try {
      const res = await updateOrderStatusAction(order.id, newStatus);
      if (!res.success) {
        setError(
          friendlyError(
            res.message,
            `Order status ${newStatus}-e update kora jayni. Page refresh kore abar try korun.`,
          ),
        );
        return;
      }
      const updatedStatus = res.data?.orderStatus ?? newStatus;
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? {
          ...o, orderStatus: updatedStatus,
          statusHistory: [...(o.statusHistory ?? []), {
            id: `local-${Date.now()}`, orderId: o.id,
            fromStatus: order.orderStatus, toStatus: updatedStatus,
            actor: 'admin', reason: null, createdAt: new Date().toISOString(),
          }],
        } : o)),
      );
      setSuccess(
        `Order #${order.id.slice(-8).toUpperCase()} ekhon ${updatedStatus}.`,
      );
      router.refresh();
    } catch (err) {
      setError(friendlyError(err, 'Order status update kora jayni. Abar try korun.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders & Fulfillment</h1>
          <p className="text-sm text-gray-500 mt-1">{orders.length} total orders</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {success}
        </p>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by ID, name, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-3 pr-8 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none"
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATUSES.map((s) => {
          const count = orders.filter((o) => o.orderStatus === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(filterStatus === s ? 'ALL' : s)}
              className={`rounded-xl border p-3 text-left transition-all ${
                filterStatus === s ? 'border-emerald-400 bg-emerald-50' : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <p className="text-xs text-gray-500 font-medium">{s}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">{count}</p>
            </button>
          );
        })}
      </div>

      {/* Orders table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">No orders found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Order ID', 'Customer', 'Address', 'Items', 'Total', 'Payment', 'Date', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((order) => (
                  <Fragment key={order.id}>
                  <tr className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-gray-600">
                      #{order.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-gray-900 text-xs">{order.customerName}</p>
                      <p className="text-gray-400 text-[11px] mt-0.5">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 max-w-[160px]">
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{order.shippingAddress}</p>
                    </td>
                    <td className="px-4 py-3.5 text-gray-600 text-xs">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</td>
                    <td className="px-4 py-3.5 font-bold text-gray-900 text-xs">৳{order.totalPrice.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-gray-500 text-xs">{order.paymentMethod}</td>
                    <td className="px-4 py-3.5 text-gray-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex min-w-[150px] flex-col items-start gap-2">
                        <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${statusColor[order.orderStatus] ?? 'bg-gray-100 text-gray-600'}`}>
                          {order.orderStatus}
                        </span>
                        {updatingId === order.id ? (
                          <span className="flex items-center gap-2 text-xs text-gray-400">
                            <Spinner size="sm" color="emerald" /> Updating…
                          </span>
                        ) : (
                          <span className="flex flex-wrap gap-1.5">
                            {NEXT_STATUS[order.orderStatus] && (
                              <button
                                type="button"
                                disabled={!!updatingId}
                                onClick={() =>
                                  handleStatusChange(order, NEXT_STATUS[order.orderStatus]!.status)
                                }
                                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {NEXT_STATUS[order.orderStatus]!.label}
                              </button>
                            )}
                            {CANCELLABLE.has(order.orderStatus) && (
                              <button
                                type="button"
                                disabled={!!updatingId}
                                onClick={() => handleStatusChange(order, 'CANCELLED')}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <XCircle className="h-3 w-3" /> Cancel
                              </button>
                            )}
                            {!NEXT_STATUS[order.orderStatus] && !CANCELLABLE.has(order.orderStatus) && (
                              <span className="text-[11px] text-gray-400">Final status</span>
                            )}
                            <button
                              type="button"
                              onClick={() => setHistoryId(historyId === order.id ? null : order.id)}
                              className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                              {historyId === order.id ? 'Hide history' : 'History'}
                            </button>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                  {historyId === order.id && (
                    <tr key={`${order.id}-history`} className="bg-gray-50/60">
                      <td colSpan={8} className="px-6 py-4">
                        <OrderStatusHistory history={order.statusHistory} title={`Order #${order.id.slice(-8).toUpperCase()} — Status History`} />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
