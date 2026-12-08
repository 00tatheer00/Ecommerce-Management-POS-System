import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { categories, getCollection, getCollectionProducts, smartCollections } from "@/lib/data";
import { CollectionView } from "@/components/collection/collection-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return [...smartCollections, ...categories].map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);
  return collection ? { title: collection.title, description: collection.description } : {};
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();

  const products = getCollectionProducts(await getProducts(), slug);
  const category = categories.find((c) => c.slug === slug);
  const tint = category?.tint ?? "#f4f4f2";
  const image = category?.image ?? products[0]?.images[0] ?? "/products/iphone-13-pro/1.webp";

  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: collection.title }]} />
      <header
        className="relative mb-8 mt-5 flex min-h-[200px] items-center overflow-hidden rounded-[28px] px-7 py-10 md:min-h-[260px] md:px-12"
        style={{ backgroundColor: tint }}
      >
        <div className="relative z-10 max-w-lg">
          <p className="eyebrow text-accent">{products.length} products</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.04em] md:text-6xl">{collection.title}</h1>
          <p className="mt-3 text-ink/60 md:text-lg">{collection.description}</p>
        </div>
        <Image
          src={image}
          alt=""
          width={340}
          height={340}
          priority
          className="absolute -bottom-10 -right-6 h-[115%] w-auto object-contain opacity-30 sm:opacity-100 md:right-10"
        />
      </header>

      <nav aria-label="Categories" className="-mx-5 mb-10 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-2">
          {[{ slug: "all", title: "All" }, ...categories].map((c) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className={clsx(
                  "block whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold transition",
                  c.slug === slug ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
                )}
              >
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <CollectionView key={slug} products={products} />
    </div>
  );
}
