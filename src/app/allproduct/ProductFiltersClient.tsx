'use client';

import { useState, useTransition, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getCategories, getAllProducts } from '@/lib/api/product';

// Fallbacks only until live data loads — real lists come from the API so
// empty categories (Earbuds/Chargers) and absent brands never show.
const FALLBACK_CATEGORIES = ['Smartphone', 'Accessories', 'Smartwatch'];
const SORT_OPTIONS = [
  { label: 'Newest',      value: 'newest' },
  { label: 'Price: Low',  value: 'price_asc' },
  { label: 'Price: High', value: 'price_desc' },
];

function ProductFiltersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [showFilters, setShowFilters] = useState(false);

  const [search,   setSearch]   = useState('');
  const [brand,    setBrand]    = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock,  setInStock]  = useState(false);
  const [sortBy,   setSortBy]   = useState('newest');
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [brands, setBrands] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((cats) => { if (!cancelled && cats.length) setCategories(cats.map((c) => c.name)); })
      .catch(() => {});
    getAllProducts()
      .then((products: { brand?: string | null }[]) => {
        if (cancelled || !Array.isArray(products)) return;
        const derived = [...new Set(products.map((p) => p.brand?.trim()).filter(Boolean) as string[])]
          .sort((a, b) => a.localeCompare(b));
        setBrands(derived);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Sync state with URL params
  useEffect(() => {
    setSearch(searchParams.get('search') ?? '');
    setBrand(searchParams.get('brand') ?? '');
    setCategory(searchParams.get('category') ?? '');
    setMinPrice(searchParams.get('minPrice') ?? '');
    setMaxPrice(searchParams.get('maxPrice') ?? '');
    setInStock(searchParams.get('inStock') === 'true');
    setSortBy(searchParams.get('sortBy') ?? 'newest');
  }, [searchParams]);

  const applyRef = useRef<(o?: Record<string, string | boolean | undefined>) => void>(() => {});

  // Debounced auto-search: typing no longer needs the Search button,
  // and we don't fire a request per keystroke.
  useEffect(() => {
    if (search === (searchParams.get('search') ?? '')) return;
    const t = setTimeout(() => applyRef.current({ search }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (
      minPrice === (searchParams.get('minPrice') ?? '') &&
      maxPrice === (searchParams.get('maxPrice') ?? '')
    ) return;
    const t = setTimeout(() => applyRef.current({ minPrice, maxPrice }), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPrice, maxPrice]);

  const apply = (overrides: Record<string, string | boolean | undefined> = {}) => {
    const vals = {
      search, brand, category, minPrice, maxPrice,
      inStock: inStock ? 'true' : undefined, sortBy,
      ...overrides,
    };
    const params = new URLSearchParams();
    Object.entries(vals).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
    startTransition(() => { router.push(`/allproduct?${params.toString()}`); });
  };
  applyRef.current = apply;

  const reset = () => {
    setSearch(''); setBrand(''); setCategory('');
    setMinPrice(''); setMaxPrice(''); setInStock(false); setSortBy('newest');
    startTransition(() => { router.push('/allproduct'); });
  };

  const hasActive = !!(search || brand || category || minPrice || maxPrice || inStock || sortBy !== 'newest');

  return (
    <div className="space-y-3">
      {/* Search + sort row */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, brand, SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && apply({ search: e.currentTarget.value })}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); apply({ sortBy: e.target.value }); }}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors ${showFilters ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActive && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
        </button>
        {hasActive && (
          <button onClick={reset} className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition-colors">
            <X className="w-4 h-4" />Clear
          </button>
        )}
        <button
          onClick={() => apply()}
          disabled={isPending}
          className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Searching…' : 'Search'}
        </button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); apply({ category: e.target.value }); }}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">All Categories</option>
              {category && !categories.includes(category) && (
                <option value={category}>{category}</option>
              )}
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Brand</label>
            <select
              value={brand}
              onChange={(e) => { setBrand(e.target.value); apply({ brand: e.target.value }); }}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">All Brands</option>
              {brand && !brands.includes(brand) && (
                <option value={brand}>{brand}</option>
              )}
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Price Range (৳)</label>
            <div className="flex items-center gap-2">
              <input
                type="number" placeholder="Min" value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <span className="text-gray-400">–</span>
              <input
                type="number" placeholder="Max" value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => { setInStock(e.target.checked); apply({ inStock: e.target.checked ? 'true' : undefined }); }}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">In Stock Only</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductFiltersClient() {
  return (
    <Suspense fallback={<div className="animate-pulse h-16 bg-gray-100 rounded-xl" />}>
      <ProductFiltersContent />
    </Suspense>
  );
}
