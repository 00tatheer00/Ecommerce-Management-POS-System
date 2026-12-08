import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection, getRelated } from "@/lib/data";
import { getProduct, getProducts } from "@/lib/catalog";
import { ProductDetails } from "@/components/product/product-details";
import { ReviewsSummary } from "@/components/product/reviews-summary";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeader } from "@/components/home/section-header";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product ? { title: product.title, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const category = getCollection(product.category) ?? { slug: "all", title: "All products" };

  return (
    <div className="container-page pt-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: category.title, href: `/collections/${category.slug}` },
          { label: product.title },
        ]}
      />
      <div className="mt-8">
        <ProductDetails key={product.id} product={product} />
      </div>
      <ReviewsSummary product={product} />
      <section className="mt-24">
        <SectionHeader title="You may also like" href={`/collections/${category.slug}`} />
        <ProductGrid products={getRelated(await getProducts(), product)} />
      </section>
    </div>
  );
}
