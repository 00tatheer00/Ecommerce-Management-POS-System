import Link from "next/link";
import { categories } from "@/lib/data";
import { iconMap } from "@/components/product/product-art";
import { SectionHeader } from "./section-header";

export function CategoryTiles() {
  return (
    <section className="container-page mt-20">
      <SectionHeader title="Shop by category" href="/collections/all" linkLabel="All products" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
        {categories.map((c) => {
          const Icon = iconMap[c.icon];
          return (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className="group flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl p-5 transition hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
                style={{ backgroundColor: c.tint }}
              >
                <span className="text-[15px] font-semibold md:text-base">{c.title}</span>
                <Icon
                  className="h-14 w-14 self-end text-ink/80 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 md:h-20 md:w-20"
                  strokeWidth={1.1}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
