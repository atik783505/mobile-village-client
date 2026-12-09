'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { getCategories, type CategoryData } from '@/lib/api/product';

export function CategoryStrip() {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories).finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-label="Shop categories">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Browse by Type</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Shop Categories</h2>
        </div>
        <Link href="/allproduct" className="text-sm font-medium text-slate-600 transition hover:text-emerald-600">View All →</Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5" aria-hidden="true">
          {[0,1,2,3,4].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
      ) : categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-sm text-slate-500">
          Categories will appear here once products are added.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link key={cat.name} href={`/allproduct?category=${encodeURIComponent(cat.name)}`}
              className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-md">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50 text-emerald-600">
                {cat.image ? (
                  <Image src={cat.image} alt="" fill unoptimized sizes="48px" className="object-cover" />
                ) : (
                  <LayoutGrid className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 group-hover:text-emerald-700">{cat.name}</p>
                <p className="text-xs text-slate-500">{cat.count} item{cat.count === 1 ? '' : 's'}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
