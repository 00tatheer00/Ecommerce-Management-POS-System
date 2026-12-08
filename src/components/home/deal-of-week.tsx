"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { discountPercent } from "@/lib/format";
import { ProductArt } from "@/components/product/product-art";
import { Price } from "@/components/ui/price";

function nextSundayMidnight() {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function DealOfWeek({ product }: { product: Product }) {
  // The clock is read only in the browser (after mount) so the server render stays static.
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = nextSundayMidnight();
    const tick = () => setLeft(Math.max(end - Date.now(), 0));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const parts = left === null
    ? ["--", "--", "--", "--"]
    : [
        Math.floor(left / 86400000),
        Math.floor(left / 3600000) % 24,
        Math.floor(left / 60000) % 60,
        Math.floor(left / 1000) % 60,
      ].map((n) => String(n).padStart(2, "0"));

  const sold = 100 - Math.round((product.stock / 40) * 100);

  return (
    <section className="container-page mt-24">
      <div className="grid gap-8 rounded-3xl border border-neutral-200 p-6 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10">
        <Link href={`/products/${product.slug}`} className="relative block overflow-hidden rounded-2xl">
          <ProductArt icon={product.icon} color={product.colors[0].hex} className="aspect-square" />
          <span className="badge absolute left-4 top-4 bg-sale text-white">
            -{discountPercent(product.price, product.compareAtPrice)}%
          </span>
        </Link>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-sale">Deal of the week</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{product.title}</h2>
          <p className="mt-3 text-neutral-600">{product.short}</p>
          <Price price={product.price} compareAt={product.compareAtPrice} size="lg" className="mt-5" />

          <div className="mt-6 flex gap-3" aria-label="Time left in this deal">
            {["Days", "Hours", "Mins", "Secs"].map((label, i) => (
              <div key={label} className="w-16 rounded-xl bg-neutral-100 py-3 text-center md:w-20">
                <p className="text-2xl font-semibold tabular-nums md:text-3xl">{parts[i]}</p>
                <p className="text-[11px] uppercase tracking-wide text-neutral-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 max-w-sm">
            <div className="flex justify-between text-sm">
              <span>Sold: <strong>{sold}%</strong></span>
              <span className="text-neutral-500">Only {product.stock} left</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sale" style={{ width: `${sold}%` }} />
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="btn btn-accent mt-8">
            Grab the deal
          </Link>
        </div>
      </div>
    </section>
  );
}
