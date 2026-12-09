'use client';

import { useState, useEffect } from 'react';
import { Wrench, CheckCircle2 } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';
import { useSession } from '@/lib/auth-client';
import AdminRedirect from '@/components/AdminRedirect';
import { friendlyError } from '@/lib/friendly-error';
import { createRepairAction } from '@/lib/actions/service';
import { isValidBdPhone, BD_PHONE_ERROR } from '@/lib/phone';

const PROBLEM_TYPES = ['Screen', 'Battery', 'Charging', 'Software', 'Speaker', 'Camera', 'Other'];

export default function RepairPage() {
  return (
    <AdminRedirect>
      <RepairForm />
    </AdminRedirect>
  );
}

function RepairForm() {
  const { data: session } = useSession();
  const user = session?.user as { id?: string; name?: string } | undefined;

  const [form, setForm] = useState({
    name: '', phone: '', phoneModel: '',
    problemType: '', description: '', preferredDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');

  // Auto-fill name from session
  useEffect(() => {
    if (user?.name && !form.name) {
      setForm((prev) => ({ ...prev, name: user.name ?? '' }));
    }
  }, [user?.name]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidBdPhone(form.phone)) { setError(BD_PHONE_ERROR); return; }
    setLoading(true); setError('');
    try {
      // Server action forwards x-user-id + x-session-token when signed in,
      // so the booking is linked to the account (guests: no auth headers).
      const res = await createRepairAction(form);
      if (!res.success) { setError(friendlyError(res.message, 'Booking failed. Abar try korun.')); }
      else { setSuccess(true); }
    } catch { setError('Something went wrong. Please try again.'); }
    setLoading(false);
  };

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center max-w-md w-full">
        <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Received!</h2>
        <p className="text-sm text-gray-500">
          We'll contact you soon at <strong>{form.phone}</strong> to confirm your appointment.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl mb-4">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Book a Repair</h1>
          <p className="text-sm text-gray-500 mt-2">
            Fill in the details below and we'll schedule your repair. No payment online.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  name="name" required value={form.name} onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  name="phone" required value={form.phone} onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  placeholder="01XXXXXXXXX"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Model</label>
              <input
                name="phoneModel" required value={form.phoneModel} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="e.g. Samsung Galaxy S23"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Problem Type</label>
              <select
                name="problemType" required value={form.problemType} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="">Select problem type</option>
                {PROBLEM_TYPES.map((p) => (
                  <option key={p} value={p.toLowerCase()}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Date</label>
              <input
                type="date" name="preferredDate" required value={form.preferredDate}
                onChange={handleChange}
                min={new Date().toISOString().slice(0, 10)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
              <textarea
                name="description" rows={3} value={form.description} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="Describe the issue in detail…"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                {error}
              </p>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {loading && <Spinner size="sm" color="white" />}
              {loading ? 'Booking…' : 'Book Repair'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
