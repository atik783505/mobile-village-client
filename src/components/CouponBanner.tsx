'use client';

import { useState } from 'react';
import { Tag, Copy, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

export interface PublicCouponBanner {
  id: string;
  code: string;
  text: string;
  discountPct: number;
  minOrderAmt: number;
  expiresAt: string | null;
}

// Home top share banner: tap the code to copy it for checkout.
// Server only returns a banner whose coupon is still valid, and this
// component also hides itself once expired — no dead codes shown.
export default function CouponBanner({ banner }: { banner: PublicCouponBanner | null }) {
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!banner || dismissed) return null;
  if (banner.expiresAt && new Date(banner.expiresAt).getTime() <= Date.now()) return null;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(banner.code);
      setCopied(true);
      toast.success(`Coupon code ${banner.code} copy hoyeche — checkout-e bosan`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Copy kora jay ni — code-ta likhe nin');
    }
  };

  return (
    <div className="bg-emerald-600 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-3 text-center sm:px-6">
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Tag className="h-4 w-4 shrink-0" />
          {banner.text}
        </span>
        <button
          type="button"
          onClick={copyCode}
          aria-label={`Copy coupon code ${banner.code}`}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-white/70 bg-white/10 px-3 py-1.5 font-mono text-sm font-bold tracking-wider transition-colors hover:bg-white/20"
        >
          {banner.code}
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span className="font-sans text-xs font-semibold">
            {copied ? 'Copied!' : 'Tap kore copy korun'}
          </span>
        </button>
        <span className="text-xs text-emerald-50">
          {banner.discountPct}% off
          {banner.minOrderAmt > 0 ? ` · min order ৳${banner.minOrderAmt.toLocaleString()}` : ''}
          {banner.expiresAt
            ? ` · ${new Date(banner.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} porjonto`
            : ''}
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Banner bondho korun"
          className="rounded-full p-1 transition-colors hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
