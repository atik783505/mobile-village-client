'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getAllProducts } from '@/lib/api/product';
import type { ProductData } from '@/types';
import ProductCard, { ProductCardSkeleton } from './ProductCard';

function Section({ eyebrow, title, href, products }: { eyebrow: string; title: string; href: string; products: ProductData[] }) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">{eyebrow}</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        </div>
        <Link href={href} className="shrink-0 text-sm font-medium text-slate-500 hover:text-emerald-600">View All →</Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

export default function HomeProducts() {
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllProducts()
      .then((all) => setProducts((all as ProductData[]) || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const { featured, trending, newest, categorySections } = useMemo(() => {
    const available = products.filter((p) => p.isAvailable !== false);
    const featuredList = available.filter((p) => p.isFeatured);
    const featured = (featuredList.length ? featuredList : available).slice(0, 4);
    const featuredIds = new Set(featured.map((p) => p.id));
    // Trending: discount first, then low stock (selling fast), then newest.
    const trending = [...available]
      .filter((p) => !featuredIds.has(p.id))
      .sort((a, b) => {
        const da = a.discountPrice && a.discountPrice < a.price ? 1 : 0;
        const db = b.discountPrice && b.discountPrice < b.price ? 1 : 0;
        if (db !== da) return db - da;
        return (a.stock ?? 999) - (b.stock ?? 999);
      })
      .slice(0, 4);
    const shown = new Set([...featured, ...trending].map((p) => p.id));
    const newest = available.filter((p) => !shown.has(p.id)).slice(0, 4);
    const byCat = new Map<string, ProductData[]>();
    for (const p of available) {
      const list = byCat.get(p.category) ?? [];
      list.push(p); byCat.set(p.category, list);
    }
    const categorySections = [...byCat.entries()]
      .filter(([, list]) => list.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 2)
      .map(([name, list]) => ({ name, products: list.slice(0, 4) }));
    return { featured, trending, newest, categorySections };
  }, [products]);

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-label="Loading products">
        <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Hand Picked</p>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Featured Products</h2></div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0,1,2,3].map((i) => <ProductCardSkeleton key={i} />)}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <h2 className="text-xl font-bold text-slate-900">Products are coming soon</h2>
          <p className="mt-2 text-sm text-slate-500">No products are listed yet. Please check back shortly, or book a repair / trade-in.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/repair" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Book a Repair</Link>
            <Link href="/trade-in" className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-500">Trade-In</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="bg-slate-50/60">
        <Section eyebrow="Hand Picked" title="Featured Products" href="/allproduct" products={featured} />
      </div>
      <Section eyebrow="Popular Now" title="Trending Products" href="/allproduct" products={trending} />
      <div className="bg-slate-50/60">
        <Section eyebrow="Just Arrived" title="New Arrivals" href="/allproduct?sortBy=newest" products={newest} />
      </div>
      {categorySections.map(({ name, products: list }) => (
        <Section key={name} eyebrow="Shop by Category" title={name}
          href={`/allproduct?category=${encodeURIComponent(name)}`} products={list} />
      ))}
    </>
  );
}
