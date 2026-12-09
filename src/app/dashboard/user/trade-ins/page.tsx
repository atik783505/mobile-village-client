import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { unstable_noStore as noStore } from 'next/cache';
import { getMyTradeInsAction } from '@/lib/actions/service';

const statusColor: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700', REVIEWING: 'bg-blue-100 text-blue-700',
  OFFER_MADE: 'bg-indigo-100 text-indigo-700', ACCEPTED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
};

export default async function MyTradeInsPage() {
  noStore();
  const res = await getMyTradeInsAction();
  const requests = res.success ? (res.data ?? []) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Trade-In Requests</h1>
          <p className="mt-1 text-sm text-gray-500">Estimates are indicative only — final offer after inspection.</p>
        </div>
        <Link href="/trade-in" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">
          <RefreshCw className="h-4 w-4" /> New Trade-In
        </Link>
      </div>

      {requests === null ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-center">
          <p className="text-sm font-semibold text-red-700">Couldn&apos;t load your trade-in requests.</p>
          <p className="mt-1 text-sm text-red-600">{res.message}</p>
          <Link href="/dashboard/user/trade-ins" className="mt-4 inline-block rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Try Again</Link>
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 py-16 text-center">
          <RefreshCw className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="text-sm font-medium text-gray-500">No trade-in requests yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <article key={r.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-gray-900">{r.oldModel} <span className="text-sm font-medium text-gray-500">· {r.condition}</span></p>
                  <p className="mt-1 text-xs text-gray-500">
                    Expected ৳{Number(r.expectedPrice).toLocaleString()} · Estimate ৳{Number(r.estimateMin).toLocaleString()}–৳{Number(r.estimateMax).toLocaleString()} · {r.phone}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusColor[r.status] ?? 'bg-gray-100 text-gray-600'}`}>
                  {r.status.replace(/_/g, ' ')}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
