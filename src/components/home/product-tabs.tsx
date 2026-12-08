"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/product/product-grid";

export function ProductTabs({ tabs }: { tabs: { label: string; products: Product[] }[] }) {
  const [active, setActive] = useState(0);
  return (
    <section className="container-page mt-20">
      <div className="mb-8 flex flex-col items-center gap-5 text-center">
        <h2 className="section-title">Trending now</h2>
        <div className="flex gap-1 rounded-full bg-neutral-100 p-1" role="tablist">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={clsx(
                "rounded-full px-4 py-2 text-sm font-medium transition md:px-5",
                i === active ? "bg-white text-ink shadow-sm" : "text-neutral-500 hover:text-ink",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel">
        <ProductGrid products={tabs[active].products.slice(0, 8)} />
      </div>
    </section>
  );
}
