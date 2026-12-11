import type { OrderStatusHistoryEntry } from '@/types';

const LABELS: Record<string, string> = {
  PENDING: 'Order Placed', PREORDER: 'Pre-order', CONFIRMED: 'Confirmed',
  PACKED: 'Packed', SHIPPED: 'Shipped', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
};
const ACTORS: Record<string, string> = {
  admin: 'Shop (admin)', shop: 'Shop', customer: 'Customer', system: 'System',
};

export function formatHistoryDate(value: string | Date): string {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export default function OrderStatusHistory({
  history, title = 'Status History',
}: {
  history?: OrderStatusHistoryEntry[] | null;
  title?: string;
}) {
  if (!history || history.length === 0) {
    return <p className="text-xs text-gray-400">Ekhono status history record nai.</p>;
  }
  return (
    <div>
      <h3 className="mb-3 text-sm font-bold text-gray-900">{title}</h3>
      <ol className="space-y-3">
        {history.map((h) => (
          <li key={h.id} className="flex gap-3 text-sm">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${h.toStatus === 'CANCELLED' ? 'bg-red-500' : 'bg-emerald-500'}`} />
            <div className="min-w-0">
              <p className="font-semibold text-gray-900">
                {h.fromStatus ? `${LABELS[h.fromStatus] ?? h.fromStatus} → ` : ''}
                {LABELS[h.toStatus] ?? h.toStatus}
                <span className="ml-2 text-xs font-normal text-gray-400">
                  {ACTORS[h.actor] ?? h.actor}
                </span>
              </p>
              <p className="text-xs text-gray-500">{formatHistoryDate(h.createdAt)}</p>
              {h.reason && <p className="mt-0.5 break-words text-xs text-gray-500">{h.reason}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
