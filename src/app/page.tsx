import Hero from "@/components/Hero";
import { CategoryStrip } from "@/components/CategoryItem";
import FeaturedProducts from "@/components/FeaturedProducts";
import { FlashSaleSection } from "@/components/FlashSale";
import { TrustStrip } from "@/components/Trust&GuaranteeStrip";
import { TestimonialsSection } from "@/components/Testimonials";
import { NewsletterSection } from "@/components/Newsletter";

export default function Home() {
  return (
    <div className="bg-white">
      {/* Hero — full bleed white section */}
      <Hero />

      {/* Trust strip */}
      <div className="bg-gray-50/60 border-y border-gray-100">
        <TrustStrip />
      </div>

      {/* Categories */}
      <CategoryStrip />

      {/* Featured Products */}
      <div className="bg-gray-50/40">
        <FeaturedProducts />
      </div>

      {/* Flash Sale */}
      <FlashSaleSection />

      {/* Testimonials */}
      <div className="bg-gray-50/40 border-y border-gray-100">
        <TestimonialsSection />
      </div>

      {/* Newsletter */}
      <NewsletterSection />
    </div>
  );
}
