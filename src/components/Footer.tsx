'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRole } from '@/lib/role-client';
import { Smartphone } from 'lucide-react';
import { getCategories } from '@/lib/api/product';

const footerLinks = {
  // Fallback until live categories load (no empty Earbuds/Chargers links).
  shop: [
    { label: 'All Products', href: '/allproduct' },
    { label: 'Smartphones', href: '/allproduct?category=Smartphone' },
    { label: 'Accessories', href: '/allproduct?category=Accessories' },
    { label: 'Smartwatches', href: '/allproduct?category=Smartwatch' },
  ],
  services: [
    { label: 'Book a Repair', href: '/repair' },
    { label: 'Trade-In / Exchange', href: '/trade-in' },
    { label: 'Track Your Order', href: '/dashboard/user/orders' },
  ],
  account: [
    { label: 'Sign In', href: '/signin' },
    { label: 'Create Account', href: '/register' },
    { label: 'My Orders', href: '/dashboard/user/orders' },
    { label: 'My Wishlist', href: '/dashboard/user/wishlist' },
  ],
};

export default function Footer() {
  const { isAdmin } = useRole();
  const [shopLinks, setShopLinks] = useState(footerLinks.shop);

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((cats) => {
        if (cancelled || !cats.length) return;
        setShopLinks([
          { label: 'All Products', href: '/allproduct' },
          ...cats.slice(0, 5).map((c) => ({
            label: c.name,
            href: `/allproduct?category=${encodeURIComponent(c.name)}`,
          })),
        ]);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  // Admins: no customer service/account links, admin shortcuts instead.
  const services = isAdmin
    ? [
        { label: 'Admin Dashboard', href: '/dashboard' },
        { label: 'Orders & Fulfillment', href: '/dashboard/admin/orders' },
        { label: 'Manage Products', href: '/dashboard/admin/manage-product' },
      ]
    : footerLinks.services;
  const account = isAdmin
    ? [
        { label: 'Customers', href: '/dashboard/admin/customers' },
        { label: 'Coupons', href: '/dashboard/admin/coupons' },
        { label: 'Sales Report', href: '/dashboard/admin/reports' },
      ]
    : footerLinks.account;
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white">
                Mobile<span className="text-emerald-400">Village</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-gray-400 max-w-xs">
              A single mobile phone shop in Bangladesh — smartphones, accessories, repair services and trade-ins, with Cash on Delivery.
            </p>

            <p className="text-sm text-gray-400">Shop address and phone will be added by the shop owner.</p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2.5">
              {shopLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Services</h3>
            <ul className="space-y-2.5">
              {services.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Account</h3>
            <ul className="space-y-2.5">
              {account.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 p-4 bg-emerald-600/10 border border-emerald-600/20 rounded-xl">
              <p className="text-xs font-semibold text-emerald-400 mb-1">Cash on Delivery</p>
              <p className="text-xs text-gray-400">Pay when you receive your order. No online payment required.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <span>© {new Date().getFullYear()} MobileVillage. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
            <Link href="/about" className="hover:text-gray-300 transition-colors">About Us</Link>
            <Link href="/returns" className="hover:text-gray-300 transition-colors">Return Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
