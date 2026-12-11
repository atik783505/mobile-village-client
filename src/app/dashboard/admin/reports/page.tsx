'use client';

import { useEffect, useState } from 'react';
import { getReportAction, ReportData } from '@/lib/actions/report';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp, Package, AlertTriangle, ShoppingBag } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';

export default function ReportsPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<'daily' | 'monthly'>('daily');
  const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');

  useEffect(() => {
    const loadReport = async () => {
      setLoading(true);
      const res = await getReportAction();
      setReport(res.success && res.data
        ? res.data
        : { daily: [], monthly: [], revenueByDay: {}, bestSellers: [], lowStock: [], outOfStock: [], totalRevenue: 0, orderCount: 0 });
      setLoading(false);
    };
    loadReport();
  }, []);

  if (loading || !report) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" color="emerald" />
      </div>
    );
  }

  // Chart series: daily = last 30 days, monthly = last 12 months
  // (Asia/Dhaka). Revenue counts DELIVERED orders only; orders counts
  // non-cancelled orders placed. Falls back to legacy revenueByDay if
  // an older server is still live.
  const series = (range === 'daily'
    ? (report.daily?.length
        ? report.daily.map((d) => ({ key: d.date, label: d.date.slice(5), revenue: d.revenue, orders: d.orders }))
        : Object.entries(report.revenueByDay).sort(([a], [b]) => a.localeCompare(b))
            .map(([date, revenue]) => ({ key: date, label: date.slice(5), revenue, orders: 0 })))
    : (report.monthly ?? []).map((m) => ({
        key: m.month,
        label: new Date(`${m.month}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        revenue: m.revenue, orders: m.orders,
      })));
  const maxVal = Math.max(...series.map((d) => d[metric]), 1);
  const seriesTotal = series.reduce((sum, d) => sum + d[metric], 0);
  const fmtVal = (v: number) => metric === 'revenue' ? `৳${v.toLocaleString()}` : `${v}`;

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-100 pb-5">
        <h1 className="text-2xl font-bold text-gray-900">Sales Report</h1>
        <p className="text-sm text-gray-500 mt-1">Din / mash onujayi sales — revenue sudhu delivered order theke (COD collection)</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: 'Revenue', value: `৳${report.totalRevenue.toLocaleString()}`, color: 'bg-emerald-50 text-emerald-600' },
          { icon: ShoppingBag, label: 'Orders', value: report.orderCount, color: 'bg-blue-50 text-blue-600' },
          { icon: AlertTriangle, label: 'Low Stock', value: report.lowStock.length, color: 'bg-amber-50 text-amber-600' },
          { icon: Package, label: 'Out of Stock', value: report.outOfStock.length, color: 'bg-red-50 text-red-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sales chart: daily 30 days / monthly 12 months, revenue/orders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {range === 'daily' ? 'Daily Sales — Last 30 Days' : 'Monthly Sales — Last 12 Months'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {metric === 'revenue' ? 'Revenue (delivered only)' : 'Orders (cancelled bad)'} · Total {fmtVal(seriesTotal)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              {([['daily', 'Din (30)'], ['monthly', 'Mash (12)']] as const).map(([v, label]) => (
                <button key={v} type="button" onClick={() => setRange(v)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${range === v ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  {label}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              {([['revenue', 'Revenue ৳'], ['orders', 'Orders']] as const).map(([v, label]) => (
                <button key={v} type="button" onClick={() => setMetric(v)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${metric === v ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {series.length === 0 || seriesTotal === 0 ? (
          <p className="text-sm text-gray-400">
            {metric === 'revenue' ? 'Ei somoye delivered order nai — revenue ekhono ৳0.' : 'Ei somoye order nai.'}
          </p>
        ) : (
          <div className="flex items-end gap-1.5 h-44 overflow-x-auto pb-1">
            {series.map((d) => {
              const v = d[metric];
              const pct = (v / maxVal) * 100;
              return (
                <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1 min-w-[2.5rem] flex-1">
                  <span className="text-[9px] text-gray-400 font-medium whitespace-nowrap">
                    {v === 0 ? '' : metric === 'revenue' ? `৳${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : v}
                  </span>
                  <div
                    className={`w-8 max-w-full rounded-t-lg transition-colors ${metric === 'revenue' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-blue-500 hover:bg-blue-600'}`}
                    style={{ height: `${Math.max(pct, v > 0 ? 4 : 1)}%` }}
                    title={`${d.key}: ${fmtVal(v)}${metric === 'revenue' ? ` · ${d.orders} orders` : ''}`}
                  />
                  <span className="text-[9px] text-gray-400 whitespace-nowrap">{d.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Best sellers */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Best Sellers (14 days)</h2>
        </div>
        {report.bestSellers.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">No sales data yet.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {report.bestSellers.map((p, idx) => (
              <div key={p.id} className="flex items-center gap-4 px-6 py-3.5">
                <span className="text-sm font-bold text-gray-400 w-5">{idx + 1}</span>
                <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                  {p.images?.[0] ? (
                    <Image src={p.images[0]} alt={p.name} width={40} height={40} loading="lazy" className="w-full h-full object-cover" unoptimized />
                  ) : <div className="w-full h-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">৳{(p.discountPrice ?? p.price).toLocaleString()}</p>
                </div>
                <span className="text-sm font-bold text-emerald-600">{p.qtySold} sold</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stock alerts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-amber-50 border-b border-amber-100">
            <h2 className="text-sm font-bold text-amber-800">Low Stock (≤5 units)</h2>
          </div>
          {report.lowStock.length === 0 ? (
            <p className="p-5 text-sm text-gray-400">None.</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {report.lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <Link href={`/dashboard/admin/manage-product/${p.id}`} className="text-sm font-medium text-gray-900 hover:text-emerald-600 truncate">{p.name}</Link>
                  <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full ml-2 shrink-0">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-red-50 border-b border-red-100">
            <h2 className="text-sm font-bold text-red-800">Out of Stock</h2>
          </div>
          {report.outOfStock.length === 0 ? (
            <p className="p-5 text-sm text-gray-400">None.</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {report.outOfStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <Link href={`/dashboard/admin/manage-product/${p.id}`} className="text-sm font-medium text-gray-900 hover:text-emerald-600 truncate">{p.name}</Link>
                  <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full ml-2 shrink-0">0 left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
