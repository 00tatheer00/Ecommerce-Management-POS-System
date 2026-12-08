import { getProductsByTag, isOnSale } from "@/lib/data";
import { getProducts } from "@/lib/catalog";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ProductTabs } from "@/components/home/product-tabs";
import { Bento } from "@/components/home/bento";
import { DealOfWeek } from "@/components/home/deal-of-week";
import { BrandMarquee } from "@/components/home/brand-marquee";
import { Testimonials } from "@/components/home/testimonials";
import { ProductCarousel } from "@/components/product/product-carousel";

export default async function HomePage() {
  const products = await getProducts();
  const deal = products.find((p) => p.slug === "apple-airpods-max-silver") ?? products.find(isOnSale) ?? products[0];
  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryTiles products={products} />
      <ProductTabs
        tabs={[
          { label: "Best sellers", href: "/collections/best-sellers", products: getProductsByTag(products, "bestseller") },
          { label: "New arrivals", href: "/collections/new-arrivals", products: getProductsByTag(products, "new") },
          { label: "On sale", href: "/collections/sale", products: products.filter(isOnSale) },
        ]}
      />
      <Bento />
      {deal && <DealOfWeek product={deal} />}
      <ProductCarousel
        title="Smartphones"
        subtitle="Apple, Samsung, Oppo, Vivo and Realme, all with official warranty."
        products={products.filter((p) => p.category === "smartphones")}
      />
      <BrandMarquee products={products} />
      <Testimonials />
    </>
  );
}
