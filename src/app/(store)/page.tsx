import { getProduct, getProductsByTag, products } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ProductTabs } from "@/components/home/product-tabs";
import { FeatureBanner } from "@/components/home/feature-banner";
import { DealOfWeek } from "@/components/home/deal-of-week";
import { BrandStrip } from "@/components/home/brand-strip";
import { Testimonials } from "@/components/home/testimonials";
import { Newsletter } from "@/components/home/newsletter";

export default function HomePage() {
  const onSale = products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price);

  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryTiles />
      <ProductTabs
        tabs={[
          { label: "Best sellers", products: getProductsByTag("bestseller") },
          { label: "New arrivals", products: getProductsByTag("new") },
          { label: "On sale", products: onSale },
        ]}
      />
      <FeatureBanner />
      <DealOfWeek product={getProduct("lumen-4k-action-camera")!} />
      <BrandStrip />
      <Testimonials />
      <Newsletter />
    </>
  );
}
