'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ShoppingBag, Search, Menu, X, ChevronDown, LayoutDashboard,
  User as UserIcon, Settings, LogOut, Heart, Package, Wrench,
  RefreshCcw, Info, Home, Store,
} from 'lucide-react';
import Image from 'next/image';
import { useSession, authClient } from '@/lib/auth-client';
import { usePathname, useRouter } from 'next/navigation';
import { Avatar, Dropdown } from '@heroui/react';
import Spinner from '@/components/ui/Spinner';
import { getCategories, type CategoryData } from '@/lib/api/product';

function getFallbackText(name?: string | null) {
  if (!name) return 'US';
  const words = name.trim().split(' ');
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const quickLinks = [
  { label: 'Track My Order', href: '/dashboard/user/orders', icon: Package },
  { label: 'Book a Repair', href: '/repair', icon: Wrench },
  { label: 'Trade-In / Exchange', href: '/trade-in', icon: RefreshCcw },
  { label: 'My Wishlist', href: '/dashboard/user/wishlist', icon: Heart },
  { label: 'About Us', href: '/about', icon: Info },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const { data: session } = useSession();
  const user = session?.user as (NonNullable<typeof session>['user'] & { role?: string }) | undefined;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { setIsMobileMenuOpen(false); }, [pathname]);

  if (pathname.startsWith('/dashboard')) return null;

  const handleLogout = async () => {
    setLogoutLoading(true);
    await authClient.signOut({ fetchOptions: { onSuccess: () => router.push('/signin') } });
    setLogoutLoading(false);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/allproduct?search=${encodeURIComponent(q)}` : '/allproduct');
  };

  const searchBox = (id: string) => (
    <form onSubmit={submitSearch} role="search" className="relative w-full">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
        <Search className="h-4 w-4" />
      </span>
      <input id={id} type="search" value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..." aria-label="Search products"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
    </form>
  );

  const avatar = (size: string) => (
    <Avatar className={`${size} text-xs`}>
      {user?.image ? (
        <Avatar.Image alt={user.name || 'User'} src={user.image} className="h-full w-full rounded-full object-cover" />
      ) : (
        <Avatar.Fallback className="flex h-full w-full items-center justify-center rounded-full bg-emerald-500/10 font-bold text-emerald-600">
          {getFallbackText(user?.name)}
        </Avatar.Fallback>
      )}
    </Avatar>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2" aria-label="Mobile Village home">
          <Image src="/assets/mobile_village.jfif" alt="Mobile Village logo" width={40} height={40}
            className="h-10 w-10 rounded-full object-cover ring-2 ring-emerald-500/20 transition-all group-hover:ring-emerald-500/50" />
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Mobile<span className="text-emerald-600">Village</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex" aria-label="Main">
          <Link href="/" className="py-2 transition-colors hover:text-slate-900">Home</Link>
          <Link href="/allproduct" className="py-2 transition-colors hover:text-slate-900">Shop</Link>
          <div className="group relative py-2">
            <button type="button" aria-haspopup="true" className="flex items-center gap-1 transition-colors hover:text-slate-900">
              Categories <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full z-50 w-56 rounded-2xl border border-slate-100 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <Link href="/allproduct" className="block rounded-xl px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700">All Products</Link>
              {categories.map((c) => (
                <Link key={c.name} href={`/allproduct?category=${encodeURIComponent(c.name)}`}
                  className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700">
                  <span>{c.name}</span><span className="text-xs text-slate-400">{c.count}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="group relative py-2">
            <button type="button" aria-haspopup="true" className="flex items-center gap-1 transition-colors hover:text-slate-900">
              Quick Links <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full z-50 w-60 rounded-2xl border border-slate-100 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {quickLinks.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700">
                  <Icon className="h-4 w-4 text-emerald-600" /> {label}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/about" className="py-2 transition-colors hover:text-slate-900">About</Link>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="w-56">{searchBox('nav-search')}</div>
          <Link href="/dashboard/user/wishlist" aria-label="Wishlist" className="rounded-xl bg-slate-50 p-2.5 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600">
            <Heart className="h-5 w-5" />
          </Link>
          <Link href="/allcart" aria-label="Cart" className="rounded-xl bg-slate-50 p-2.5 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600">
            <ShoppingBag className="h-5 w-5" />
          </Link>
          {user ? (
            <Dropdown>
              <Dropdown.Trigger aria-label="Profile menu" className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-500/30 p-0.5 hover:border-emerald-500">
                  {avatar('h-full w-full')}
                </div>
              </Dropdown.Trigger>
              <Dropdown.Popover className="w-64 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-xl">
                <div className="mb-1 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3">
                  <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">{user.email}</p>
                  <span className="mt-1.5 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {user.role || 'User'}
                  </span>
                </div>
                <Dropdown.Menu className="space-y-1 p-1">
                  {[
                    { id: 'profile', label: 'My Profile', href: '/dashboard/user/profile', icon: UserIcon },
                    { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
                    { id: 'orders', label: 'My Orders', href: '/dashboard/user/orders', icon: Package },
                    { id: 'wishlist', label: 'My Wishlist', href: '/dashboard/user/wishlist', icon: Heart },
                    { id: 'settings', label: 'Profile Settings', href: '/dashboard/user/profile', icon: Settings },
                  ].map(({ id, label, href, icon: Icon }) => (
                    <Dropdown.Item key={id} id={id} textValue={label} onClick={() => router.push(href)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700">
                      <Icon className="h-4 w-4 text-emerald-600" /><span>{label}</span>
                    </Dropdown.Item>
                  ))}
                  <Dropdown.Item id="logout" textValue="Logout" onClick={handleLogout}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
                    {logoutLoading ? <Spinner size="sm" color="red" /> : <LogOut className="h-4 w-4" />}
                    <span>{logoutLoading ? 'Signing out…' : 'Log Out'}</span>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/signin" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600">Sign In</Link>
              <Link href="/register" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700">Register</Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/allcart" aria-label="Cart" className="p-2 text-slate-700"><ShoppingBag className="h-5 w-5" /></Link>
          <button type="button" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu" aria-expanded={isMobileMenuOpen}
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100">
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-b border-slate-100 bg-white px-4 pb-6 pt-2 shadow-lg lg:hidden">
          {searchBox('mobile-search')}
          <nav className="mt-4 flex flex-col gap-1 font-medium text-slate-700" aria-label="Mobile">
            {[
              { label: 'Home', href: '/', icon: Home },
              { label: 'Shop All Products', href: '/allproduct', icon: Store },
              { label: 'About Us', href: '/about', icon: Info },
            ].map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-emerald-700">
                <Icon className="h-4 w-4 text-emerald-600" /> {label}
              </Link>
            ))}
            {categories.length > 0 && (
              <>
                <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-slate-400">Categories</p>
                {categories.map((c) => (
                  <Link key={c.name} href={`/allproduct?category=${encodeURIComponent(c.name)}`}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-emerald-700">
                    <span>{c.name}</span><span className="text-xs text-slate-400">{c.count} items</span>
                  </Link>
                ))}
              </>
            )}
            <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-slate-400">Quick Links</p>
            {quickLinks.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-emerald-700">
                <Icon className="h-4 w-4 text-emerald-600" /> {label}
              </Link>
            ))}
          </nav>

          {/* Profile section inside hamburger menu */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">{avatar('h-full w-full')}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="mt-1 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{user.role || 'user'}</span>
                  </div>
                </div>
                {[
                  { label: 'My Profile', href: '/dashboard/user/profile', icon: UserIcon },
                  { label: 'Edit Profile', href: '/dashboard/user/profile', icon: Settings },
                  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
                  { label: 'My Orders', href: '/dashboard/user/orders', icon: Package },
                  { label: 'My Wishlist', href: '/dashboard/user/wishlist', icon: Heart },
                ].map(({ label, href, icon: Icon }) => (
                  <Link key={label} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700">
                    <Icon className="h-4 w-4 text-emerald-600" /> {label}
                  </Link>
                ))}
                <button type="button" onClick={handleLogout} disabled={logoutLoading}
                  className="flex w-full items-center gap-3 rounded-xl bg-rose-50 px-3 py-2.5 text-left font-medium text-rose-600 disabled:opacity-60">
                  {logoutLoading ? <Spinner size="sm" color="red" /> : <LogOut className="h-4 w-4" />}
                  {logoutLoading ? 'Signing out…' : 'Logout'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="px-1 text-sm text-slate-500">Sign in to manage your profile, orders and wishlist. Guest checkout is also available.</p>
                <Link href="/signin" className="block rounded-xl bg-slate-900 py-2.5 text-center font-medium text-white">Sign In</Link>
                <Link href="/register" className="block rounded-xl border border-slate-300 py-2.5 text-center font-medium text-slate-700">Create Account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
