'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, Wrench } from 'lucide-react';
import {
  getAllRepairsAdminAction, getAllTradeInsAdminAction,
  updateRepairStatusAction, updateTradeInStatusAction,
} from '@/lib/actions/service';
import { friendlyError } from '@/lib/friendly-error';
import type { RepairBooking, TradeInRequest } from '@/types';

const REPAIR_STATUSES = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const TRADEIN_STATUSES = ['PENDING', 'REVIEWING', 'OFFER_MADE', 'ACCEPTED', 'REJECTED'];

const statusColor: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700', CONFIRMED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-700', COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700', REVIEWING: 'bg-blue-100 text-blue-700',
  OFFER_MADE: 'bg-indigo-100 text-indigo-700', ACCEPTED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
};

type Row = RepairBooking | TradeInRequest;

// Admin list + status update for repair bookings / trade-in requests.
export default function ServiceAdminClient({ kind }: { kind: 'repairs' | 'trade-ins' }) {
  const isRepair = kind === 'repairs';
  const statuses = isRepair ? REPAIR_STATUSES : TRADEIN_STATUSES;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError('');
    const res = isRepair ? await getAllRepairsAdminAction() : await getAllTradeInsAdminAction();
    if (res.success) setRows((res.data ?? []) as Row[]);
    else { setRows(null); setError(friendlyError(res.message, 'Could not load. Please try again.')); }
  }, [isRepair]);

  useEffect(() => { load(); }, [load]);

  const update = async (row: Row, status: string) => {
    if (row.status === status || updatingId) return;
    setUpdatingId(row.id); setNotice(''); setError('');
    const res = isRepair
      ? await updateRepairStatusAction(row.id, status)
      : await updateTradeInStatusAction(row.id, status);
    if (res.success) {
      setRows((prev) => (prev ?? []).map((r) => (r.id === row.id ? { ...r, status } : r)));
      setNotice(`Status updated to ${status.replace(/_/g, ' ')}.`);
    } else {
      setError(friendlyError(res.message, 'Status update failed. Please try again.'));
    }
    setUpdatingId(null);
  };

  const title = isRepair ? 'Repair Bookings' : 'Trade-In Requests';
  const Icon = isRepair ? Wrench : RefreshCw;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <Icon className="h-6 w-6 text-emerald-600" /> {title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {rows ? `${rows.length} request${rows.length !== 1 ? 's' : ''}` : 'Loading…'}
          </p>
        </div>
        <button type="button" onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {notice && <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{notice}</p>}

      {error ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-center">
          <p className="text-sm font-semibold text-red-700">Couldn&apos;t load {title.toLowerCase()}.</p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button type="button" onClick={load} className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
            Try Again
          </button>
        </div>
      ) : rows === null ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 py-16 text-center">
          <Icon className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="text-sm font-medium text-gray-500">No {title.toLowerCase()} yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const repair = row as RepairBooking;
            const trade = row as TradeInRequest;
            return (
              <article key={row.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900">
                      {isRepair ? repair.phoneModel : trade.oldModel}
                      <span className="ml-2 text-sm font-medium text-gray-500">
                        {isRepair ? repair.problemType : trade.condition}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {row.name} · <a href={`tel:${row.phone}`} className="font-semibold text-emerald-700 hover:underline">{row.phone}</a>
                      {row.user?.email ? ` · ${row.user.email}` : ' · Guest'}
                    </p>
                    {isRepair ? (
                      <p className="mt-1 text-xs text-gray-500">
                        Preferred: {new Date(repair.preferredDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {repair.description ? ` · ${repair.description}` : ''}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-500">
                        Expected ৳{Number(trade.expectedPrice).toLocaleString()} · Estimate ৳{Number(trade.estimateMin).toLocaleString()}–৳{Number(trade.estimateMax).toLocaleString()}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(row.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusColor[row.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {row.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  {statuses.map((s) => (
                    <button key={s} type="button" disabled={row.status === s || updatingId === row.id}
                      onClick={() => update(row, s)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:cursor-default ${
                        row.status === s
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50'
                      }`}>
                      {updatingId === row.id && row.status !== s ? '…' : s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
