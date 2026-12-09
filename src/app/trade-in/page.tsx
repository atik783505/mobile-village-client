'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';
import AdminRedirect from '@/components/AdminRedirect';
import { friendlyError } from '@/lib/friendly-error';
import { createTradeInAction } from '@/lib/actions/service';
import { useSession } from '@/lib/auth-client';
import { isValidBdPhone, BD_PHONE_ERROR } from '@/lib/phone';

const CONDITIONS = [
  { value: 'excellent', label: 'Excellent — Like new, no scratches' },
  { value: 'good',      label: 'Good — Minor scratches, fully functional' },
  { value: 'fair',      label: 'Fair — Visible wear, fully functional' },
  { value: 'poor',      label: 'Poor — Heavy damage or partial function' },
];

interface EstimateResult {
  estimateMin: number;
  estimateMax: number;
}

export default function TradeInPage() {
  return (
    <AdminRedirect>
      <TradeInForm />
    </AdminRedirect>
  );
}

function TradeInForm() {
  const { data: session } = useSession();
  const [form, setForm] = useState({
    name: '', phone: '', oldModel: '', condition: '', expectedPrice: '',
  });
  const [loading, setLoading]     = useState(false);
  const [estimate, setEstimate]   = useState<EstimateResult | null>(null);
  const [error, setError]         = useState('');

  useEffect(() => {
    if (session?.user?.name) {
      setForm((prev) => (prev.name ? prev : { ...prev, name: session.user.name ?? '' }));
    }
  }, [session?.user?.name]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidBdPhone(form.phone)) { setError(BD_PHONE_ERROR); return; }
    setLoading(true); setError(''); setEstimate(null);
    try {
      // Server action forwards x-user-id + x-session-token when signed in.
      const res = await createTradeInAction({ ...form, expectedPrice: parseFloat(form.expectedPrice) });
      if (!res.success || !res.data) { setError(friendlyError(res.message, 'Request failed. Abar try korun.')); }
      else {
        setEstimate({ estimateMin: res.data.estimateMin, estimateMax: res.data.estimateMax });
      }
    } catch { setError('Something went wrong. Please try again.'); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl mb-4">
            <RefreshCw className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Exchange / Trade-In</h1>
          <p className="text-sm text-gray-500 mt-2">
            Get an estimate for your old phone. We'll contact you after reviewing your request.
          </p>
        </div>

        {/* Disclaimer */}
        <div className="mb-5 flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>The estimate range below is <strong>indicative only</strong> and not a guaranteed price. Final offer depends on physical inspection.</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input name="name" required value={form.name} onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input name="phone" required value={form.phone} onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="01XXXXXXXXX" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Phone Model</label>
              <input name="oldModel" required value={form.oldModel} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="e.g. iPhone 13 128GB" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
              <select name="condition" required value={form.condition} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                <option value="">Select condition</option>
                {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Expected Price (৳)</label>
              <input type="number" name="expectedPrice" required value={form.expectedPrice} onChange={handleChange}
                min={0} placeholder="e.g. 20000"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors">
              {loading && <Spinner size="sm" color="white" />}
              {loading ? 'Submitting…' : 'Get Estimate'}
            </button>
          </form>

          {/* Estimate result */}
          {estimate && (
            <div className="mt-6 p-5 bg-blue-50 border border-blue-200 rounded-2xl text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-blue-700">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold">Request Submitted!</span>
              </div>
              <p className="text-xs text-blue-600">Indicative estimate range:</p>
              <p className="text-2xl font-extrabold text-blue-900">
                ৳{estimate.estimateMin.toLocaleString()} – ৳{estimate.estimateMax.toLocaleString()}
              </p>
              <p className="text-xs text-blue-500">
                This is an estimate only. Final price will be confirmed after inspection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
