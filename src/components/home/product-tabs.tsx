"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/product/product-grid";

export function ProductTabs({ tabs }: { tabs: { label: string; href: string; products: Product[] }[] }) {
  const [active, setActive] = useState(0);
  return (
    <section className="container-page mt-24 md:mt-32">
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-accent">This week</p>
          <h2 className="section-title mt-2">Trending gadgets</h2>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={clsx(
                "shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition",
                i === active ? "border-ink bg-ink text-white" : "border-line text-ink/70 hover:border-ink hover:text-ink",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" key={active} className="animate-fade-in">
        <ProductGrid products={tabs[active].products.slice(0, 8)} />
      </div>
      <div className="mt-12 text-center">
        <Link href={tabs[active].href} className="btn btn-outline">
          View all {tabs[active].label.toLowerCase()} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
