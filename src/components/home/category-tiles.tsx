import Image from "next/image";
import Link from "next/link";
import { categories, countInCategory } from "@/lib/data";
import type { Product } from "@/lib/types";
import { SectionHeader } from "./section-header";

export function CategoryTiles({ products }: { products: Product[] }) {
  return (
    <section className="container-page mt-20 md:mt-28">
      <SectionHeader title="Shop by category" href="/collections/all" linkLabel="All products" />
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:px-0">
        {categories.map((c) => (
          <li key={c.slug} className="w-[42%] shrink-0 sm:w-[30%] md:w-auto">
            <Link href={`/collections/${c.slug}`} className="group block">
              <div className="relative aspect-square overflow-hidden rounded-[28px] transition duration-300 group-hover:rounded-[40px]" style={{ backgroundColor: c.tint }}>
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 20vw, 45vw"
                  className="object-contain p-[16%] transition duration-500 group-hover:scale-110 group-hover:-rotate-3"
                />
              </div>
              <div className="mt-4 text-center">
                <p className="font-bold transition group-hover:text-accent">{c.title}</p>
                <p className="mt-0.5 text-sm text-muted">{countInCategory(products, c.slug)} products</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
