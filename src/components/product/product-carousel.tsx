"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function ProductCarousel({ title, subtitle, products }: { title: string; subtitle?: string; products: Product[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="container-page mt-24 md:mt-32">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-ink">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next" className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-ink">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <ul ref={track} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 md:mx-0 md:gap-5 md:scroll-px-0 md:px-0">
        {products.map((p) => (
          <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-60px)/4)]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
