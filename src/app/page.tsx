import Hero from "@/components/Hero";
import { CategoryStrip } from "@/components/CategoryItem";
import HomeProducts from "@/components/HomeProducts";
import { FlashSaleSection } from "@/components/FlashSale";
import { TrustStrip } from "@/components/Trust&GuaranteeStrip";
import { TestimonialsSection } from "@/components/Testimonials";
import { NewsletterSection } from "@/components/Newsletter";

export default function Home() {
  return (
    <div className="bg-white text-slate-900">
      <Hero />
      <div className="border-y border-slate-100 bg-slate-50/60">
        <TrustStrip />
      </div>
      {/* Dynamic categories from real product data */}
      <CategoryStrip />
      {/* Products directly on home: Featured, Trending, New, category-wise */}
      <HomeProducts />
      <FlashSaleSection />
      <div className="border-y border-slate-100 bg-slate-50/40">
        <TestimonialsSection />
      </div>
      <NewsletterSection />
    </div>
  );
}
