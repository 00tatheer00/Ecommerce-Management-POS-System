import Link from "next/link";
import { getBrands } from "@/lib/data";
import type { Product } from "@/lib/types";

export function BrandMarquee({ products }: { products: Product[] }) {
  const brands = getBrands(products);
  const row = [...brands, ...brands];
  return (
    <section className="mt-24 overflow-hidden border-y border-line py-8 md:mt-32">
      <div className="flex w-max animate-marquee gap-16 pr-16 hover:[animation-play-state:paused]">
        {row.map((b, i) => (
          <Link
            key={`${b}-${i}`}
            href={`/search?q=${encodeURIComponent(b)}`}
            className="text-3xl font-extrabold tracking-[-0.04em] text-neutral-300 transition hover:text-ink md:text-4xl"
            aria-hidden={i >= brands.length}
            tabIndex={i >= brands.length ? -1 : 0}
          >
            {b}
          </Link>
        ))}
      </div>
    </section>
  );
}
