'use client';
import { useState } from 'react';
import { Ban, Trash2, Plus } from 'lucide-react';
import { addBlacklistAction, removeBlacklistAction, BlacklistEntry } from '@/lib/actions/blacklist';
import { isValidBdPhone, BD_PHONE_ERROR } from '@/lib/phone';
import { friendlyError } from '@/lib/friendly-error';

export default function BlacklistManager({ initialEntries }: { initialEntries: BlacklistEntry[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [phone, setPhone] = useState(''); const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidBdPhone(phone)) { setError(BD_PHONE_ERROR); return; }
    setLoading(true); setError('');
    const res = await addBlacklistAction(phone.trim(), reason.trim());
    if (res.success && res.data) { setEntries((p) => [res.data as BlacklistEntry, ...p.filter((x) => x.phone !== (res.data as BlacklistEntry).phone)]); setPhone(''); setReason(''); }
    else setError(friendlyError(res.message, 'Blacklist-e add kora jayni.'));
    setLoading(false);
  };
  const remove = async (id: string) => {
    const res = await removeBlacklistAction(id);
    if (res.success) setEntries((p) => p.filter((x) => x.id !== id));
    else setError(friendlyError(res.message, 'Sorano jayni.'));
  };
  const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none';
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div><h1 className="flex items-center gap-2 text-xl font-bold text-slate-900"><Ban className="h-5 w-5 text-red-500" /> Blacklisted Numbers</h1>
      <p className="mt-1 text-sm text-slate-500">Ei number gula theke order/repair/trade-in kora jabe na. 3-ta cancelled order hole number auto-blacklist hobe.</p></div>
      <form onSubmit={add} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="017XXXXXXXX" className={field} />
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Karon (optional) — jemon fake order" className={field} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"><Plus className="h-4 w-4" /> {loading ? 'Add hocche…' : 'Blacklist-e Add Korun'}</button>
      </form>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {entries.length === 0 ? <p className="p-5 text-sm text-slate-500">Blacklist-e kono number nai.</p> :
          entries.map((en) => (
            <div key={en.id} className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3 last:border-0">
              <div><p className="font-semibold text-slate-900">{en.phone}</p>
              <p className="text-xs text-slate-500">{en.reason || '—'} · {new Date(en.createdAt).toLocaleDateString()}</p></div>
              <button onClick={() => remove(en.id)} aria-label="Remove from blacklist" className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div>))}
      </div>
    </div>
  );
}
