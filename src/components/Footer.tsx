import Link from 'next/link';
import { Smartphone, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';

const footerLinks = {
  shop: [
    { label: 'All Products', href: '/allproduct' },
    { label: 'Smartphones', href: '/allproduct?category=Smartphone' },
    { label: 'Accessories', href: '/allproduct?category=Accessories' },
    { label: 'Earbuds & Audio', href: '/allproduct?category=Earbuds' },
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
              Bangladesh's trusted destination for original smartphones, accessories, repair services and trade-ins. 100% authentic, always.
            </p>

            <div className="space-y-2.5 text-sm">
              <a href="tel:+8801700000000" className="flex items-center gap-2.5 hover:text-emerald-400 transition-colors">
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                +880 1700-000000
              </a>
              <a href="mailto:support@mobilevillage.com" className="flex items-center gap-2.5 hover:text-emerald-400 transition-colors">
                <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                support@mobilevillage.com
              </a>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-gray-400">123 Shop Road, Dhaka 1200, Bangladesh</span>
              </div>
            </div>

            {/* Social */}
            <div className="flex gap-3 pt-1">
              {[
                { label: 'Facebook', href: '#', text: 'fb' },
                { label: 'YouTube', href: '#', text: 'yt' },
                { label: 'WhatsApp', href: '#', text: 'wa' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-emerald-600 flex items-center justify-center text-xs font-bold text-gray-400 hover:text-white transition-colors"
                >
                  {s.text.toUpperCase()}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2.5">
              {footerLinks.shop.map((l) => (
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
              {footerLinks.services.map((l) => (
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
              {footerLinks.account.map((l) => (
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
          </div>
        </div>
      </div>
    </footer>
  );
}
