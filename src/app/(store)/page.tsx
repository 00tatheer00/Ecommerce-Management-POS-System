import { getProduct, getProductsByTag, isOnSale, products } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ProductTabs } from "@/components/home/product-tabs";
import { Bento } from "@/components/home/bento";
import { DealOfWeek } from "@/components/home/deal-of-week";
import { BrandMarquee } from "@/components/home/brand-marquee";
import { Testimonials } from "@/components/home/testimonials";
import { ProductCarousel } from "@/components/product/product-carousel";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryTiles />
      <ProductTabs
        tabs={[
          { label: "Best sellers", href: "/collections/best-sellers", products: getProductsByTag("bestseller") },
          { label: "New arrivals", href: "/collections/new-arrivals", products: getProductsByTag("new") },
          { label: "On sale", href: "/collections/sale", products: products.filter(isOnSale) },
        ]}
      />
      <Bento />
      <DealOfWeek product={getProduct("apple-airpods-max-silver")!} />
      <ProductCarousel
        title="Smartphones"
        subtitle="Apple, Samsung, Oppo, Vivo and Realme, all with official warranty."
        products={products.filter((p) => p.category === "smartphones")}
      />
      <BrandMarquee />
      <Testimonials />
    </>
  );
}
