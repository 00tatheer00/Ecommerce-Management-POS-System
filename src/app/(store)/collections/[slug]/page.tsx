import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { categories, getCollection, getCollectionProducts, smartCollections } from "@/lib/data";
import { CollectionView } from "@/components/collection/collection-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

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

  const products = getCollectionProducts(slug);

  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: collection.title }]} />
      <header className="mb-8 mt-6">
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{collection.title}</h1>
        <p className="mt-3 text-neutral-500">{collection.description}</p>
      </header>

      <nav aria-label="Categories" className="-mx-5 mb-10 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-2">
          {[{ slug: "all", title: "All" }, ...categories].map((c) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className={clsx(
                  "block whitespace-nowrap rounded-full border px-4 py-2 text-sm transition",
                  c.slug === slug ? "border-ink bg-ink text-white" : "border-neutral-300 hover:border-ink",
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
