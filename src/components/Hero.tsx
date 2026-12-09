'use client';

import Link from 'next/link';
import { useRole } from '@/lib/role-client';
import { ShoppingBag, Wrench, RefreshCw, ArrowRight } from 'lucide-react';

export default function Hero() {
  const { isAdmin } = useRole();
  return (
    <section className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Mobile Village — your mobile shop
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-gray-900 leading-[1.1]">
              Premium Phones,{' '}
              <span className="text-emerald-600">Genuine</span>{' '}
              Accessories
            </h1>

            <p className="text-base sm:text-lg text-gray-500 leading-relaxed max-w-md">
              Browse smartphones and accessories, book a repair, or exchange your old phone. Pay Cash on Delivery when your order reaches you.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/allproduct"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm shadow-emerald-500/20 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                Shop Now
              </Link>
              {isAdmin ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 font-semibold rounded-xl transition-all"
                >
                  Admin Dashboard
                </Link>
              ) : (
                <Link
                  href="/repair"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 font-semibold rounded-xl transition-all"
                >
                  <Wrench className="w-4 h-4" />
                  Book Repair
                </Link>
              )}
            </div>

            {/* Quick trust badges */}
            <div className="flex flex-wrap gap-4 pt-2">
              {[
                '✓ Clear prices',
                '✓ Cash on Delivery',
                '✓ Repair booking',
              ].map((t) => (
                <span key={t} className="text-xs font-medium text-gray-500">{t}</span>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="relative">
            <div className="relative h-[360px] sm:h-[440px] rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-50 to-gray-100 shadow-xl">
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <div className="w-36 sm:w-44 h-72 sm:h-80 rounded-[2rem] bg-gray-900 p-2 shadow-2xl rotate-[-4deg]">
                  <div className="w-full h-full rounded-[1.6rem] bg-gradient-to-br from-emerald-400 via-teal-500 to-gray-900 flex flex-col items-center justify-center text-white gap-2 px-4 text-center">
                    <span className="text-2xl font-extrabold">Mobile Village</span>
                    <span className="text-xs opacity-90">Phones · Repair · Exchange</span>
                    <span className="mt-3 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">Cash on Delivery</span>
                  </div>
                </div>
              </div>
              {/* overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>

            {/* Floating cards */}
            <div className="absolute -bottom-5 left-5 sm:left-8 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                COD
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Cash on Delivery</p>
                <p className="text-xs text-gray-500">Pay when you receive</p>
              </div>
            </div>

            <div className="absolute -top-4 right-5 sm:right-8 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 text-white rounded-xl flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Repair &amp; Exchange</p>
                <p className="text-xs text-gray-500">Book online, pay at the shop</p>
              </div>
            </div>
          </div>

        </div>

        {/* Service quick links */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {(isAdmin
            ? [
                { href: '/allproduct', icon: <ShoppingBag className="w-4 h-4" />, label: 'View Shop', desc: 'Customer view of products' },
                { href: '/dashboard/admin/orders', icon: <Wrench className="w-4 h-4" />, label: 'Orders', desc: 'Fulfil customer orders' },
                { href: '/dashboard/admin/manage-product', icon: <RefreshCw className="w-4 h-4" />, label: 'Products', desc: 'Manage catalogue' },
              ]
            : [
                { href: '/allproduct', icon: <ShoppingBag className="w-4 h-4" />, label: 'Buy Phone', desc: 'Latest models in stock' },
                { href: '/repair', icon: <Wrench className="w-4 h-4" />, label: 'Book Repair', desc: 'Screen, battery & more' },
                { href: '/trade-in', icon: <RefreshCw className="w-4 h-4" />, label: 'Trade-In', desc: 'Sell your old phone' },
              ]
          ).map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="flex items-center gap-3 p-4 bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 rounded-2xl transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-all shrink-0">
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 group-hover:text-emerald-700">{s.label}</p>
                <p className="text-xs text-gray-500 truncate">{s.desc}</p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-emerald-500 ml-auto shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
