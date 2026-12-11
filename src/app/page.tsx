import Hero from "@/components/Hero";
import { CategoryStrip } from "@/components/CategoryItem";
import HomeProducts from "@/components/HomeProducts";
import { FlashSaleSection } from "@/components/FlashSale";
import { TrustStrip } from "@/components/Trust&GuaranteeStrip";
import { TestimonialsSection } from "@/components/Testimonials";
import { NewsletterSection } from "@/components/Newsletter";
import { getAllProducts, type CategoryData } from "@/lib/api/product";
import CouponBanner, { type PublicCouponBanner } from "@/components/CouponBanner";
import { serverFetch } from "@/lib/core/server";
import type { ProductData } from "@/types";

// Single server-side product fetch for the whole home page.
// Previously CategoryStrip, HomeProducts and FlashSale each fetched
// separately from the browser (3 API round-trips + duplicate categories
// fetch in the navbar). Categories and flash-sale items are derived
// from the same list, mirroring the API's flash-sale rule.
export default async function Home() {
  const products: ProductData[] = (await getAllProducts().catch(() => [])) ?? [];
  // Featured coupon share banner (server hides expired/invalid ones).
  const couponBanner: PublicCouponBanner | null = await serverFetch("/api/coupons/banner")
    .then((res) => res.data ?? null)
    .catch(() => null);
  const available = products.filter((p) => p.isAvailable !== false);

  const byCategory = new Map<string, CategoryData>();
  for (const p of available) {
    const entry = byCategory.get(p.category) ?? {
      name: p.category,
      count: 0,
      image: p.images?.[0] ?? null,
    };
    entry.count += 1;
    if (!entry.image && p.images?.[0]) entry.image = p.images[0];
    byCategory.set(p.category, entry);
  }
  const categories = [...byCategory.values()].sort((a, b) => b.count - a.count);

  const now = Date.now();
  const flashSale = available
    .filter(
      (p) =>
        p.discountPrice != null &&
        (!p.saleEndsAt || new Date(p.saleEndsAt).getTime() > now),
    )
    .slice(0, 8);

  return (
    <div className="bg-white text-slate-900">
      <CouponBanner banner={couponBanner} />
      <Hero />
      <div className="border-y border-slate-100 bg-slate-50/60">
        <TrustStrip />
      </div>
      {/* Dynamic categories from real product data */}
      <CategoryStrip categories={categories} />
      {/* Products directly on home: Featured, Trending, New, category-wise */}
      <HomeProducts products={available} />
      <FlashSaleSection products={flashSale} />
      <div className="border-y border-slate-100 bg-slate-50/40">
        <TestimonialsSection />
      </div>
      <NewsletterSection />
    </div>
  );
}
