'use client';

import { useState } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight, Tag } from 'lucide-react';
import { createCouponAction, deleteCouponAction, updateCouponAction, CouponData } from '@/lib/actions/coupon';
import Spinner from '@/components/ui/Spinner';
import { friendlyError } from '@/lib/friendly-error';

export default function CouponManager({ initialCoupons }: { initialCoupons: CouponData[] }) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading]  = useState(false);
  const [error, setError]      = useState('');
  const [form, setForm] = useState({
    code: '', discountPct: '', minOrderAmt: '', expiresAt: '', usageLimit: '', isActive: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await createCouponAction({
      code:         form.code.trim().toUpperCase(),
      discountPct:  parseInt(form.discountPct, 10),
      minOrderAmt:  form.minOrderAmt ? parseFloat(form.minOrderAmt) : 0,
      expiresAt:    form.expiresAt || null,
      usageLimit:   form.usageLimit ? parseInt(form.usageLimit, 10) : null,
      isActive:     form.isActive,
    } as any);
    if (res.success) {
      setCoupons((prev) => [res.data as CouponData, ...prev]);
      setShowForm(false);
      setForm({ code: '', discountPct: '', minOrderAmt: '', expiresAt: '', usageLimit: '', isActive: true });
    } else { setError(friendlyError(res.message, 'Failed to create coupon.')); }
    setLoading(false);
  };

  const handleToggle = async (c: CouponData) => {
    const res = await updateCouponAction(c.id, { isActive: !c.isActive });
    if (res.success) {
      setCoupons((prev) => prev.map((x) => x.id === c.id ? { ...x, isActive: !c.isActive } : x));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    const res = await deleteCouponAction(id);
    if (res.success) setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const isExpired = (c: CouponData) => c.expiresAt ? new Date(c.expiresAt) < new Date() : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
          <p className="text-sm text-gray-500 mt-1">{coupons.length} coupon{coupons.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Coupon
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">New Coupon</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'code',        label: 'Code',           type: 'text',   placeholder: 'SAVE20',  required: true  },
              { name: 'discountPct', label: 'Discount %',     type: 'number', placeholder: '20',      required: true  },
              { name: 'minOrderAmt', label: 'Min Order (৳)',  type: 'number', placeholder: '500',     required: false },
              { name: 'usageLimit',  label: 'Usage Limit',    type: 'number', placeholder: 'Unlimited', required: false },
              { name: 'expiresAt',   label: 'Expires At',     type: 'date',   placeholder: '',        required: false },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">{f.label}</label>
                <input
                  type={f.type} name={f.name} required={f.required}
                  placeholder={f.placeholder}
                  value={(form as any)[f.name]}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            ))}
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="accent-emerald-600 w-4 h-4" />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-60 transition-colors">
              {loading && <Spinner size="sm" color="white" />}
              {loading ? 'Creating…' : 'Create Coupon'}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-5 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 text-sm font-semibold rounded-xl transition-colors">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Coupons list */}
      {coupons.length === 0 ? (
        <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">No coupons yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Code', 'Discount', 'Min Order', 'Usage', 'Expires', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {coupons.map((c) => (
                  <tr key={c.id} className={`hover:bg-gray-50/60 transition-colors ${isExpired(c) ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-900 text-xs">{c.code}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-emerald-700">{c.discountPct}% off</td>
                    <td className="px-4 py-3.5 text-xs text-gray-600">৳{c.minOrderAmt.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-xs text-gray-600">
                      {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ' uses'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-500">
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      {isExpired(c) && <span className="ml-1 text-red-500">(expired)</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => handleToggle(c)} title={c.isActive ? 'Deactivate' : 'Activate'}>
                        {c.isActive
                          ? <ToggleRight className="w-5 h-5 text-emerald-500" />
                          : <ToggleLeft className="w-5 h-5 text-gray-400" />
                        }
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => handleDelete(c.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
