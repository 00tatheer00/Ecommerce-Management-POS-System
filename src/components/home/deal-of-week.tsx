"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/format";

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

  const parts =
    left === null
      ? ["--", "--", "--", "--"]
      : [
          Math.floor(left / 86400000),
          Math.floor(left / 3600000) % 24,
          Math.floor(left / 60000) % 60,
          Math.floor(left / 1000) % 60,
        ].map((n) => String(n).padStart(2, "0"));

  const claimed = 72;
  const off = discountPercent(product.price, product.compareAtPrice);

  return (
    <section className="container-page mt-24 md:mt-32">
      <div className="relative grid overflow-hidden rounded-[32px] bg-ink text-white md:grid-cols-2">
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_25%_50%,rgba(214,255,74,0.18),transparent)]" />
        <div className="relative flex min-h-[340px] items-center justify-center p-8 md:min-h-[560px]">
          <div className="absolute h-[65%] w-[65%] rounded-full border border-white/10" />
          <div className="absolute h-[85%] w-[85%] rounded-full border border-white/5" />
          <Image src={product.images[0]} alt={product.title} width={520} height={520} className="relative w-[78%] max-w-[440px] animate-float drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]" />
          <span className="absolute left-8 top-8 grid h-20 w-20 rotate-[-12deg] place-items-center rounded-full bg-lime text-center text-ink">
            <span className="text-xl font-extrabold leading-none">-{off}%<span className="block text-[10px] font-bold">OFF</span></span>
          </span>
        </div>

        <div className="relative flex flex-col justify-center p-8 pt-0 md:p-14 md:pl-4">
          <p className="eyebrow text-lime">Deal of the week</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] md:text-6xl">{product.title}</h2>
          <p className="mt-4 max-w-md text-white/60">{product.description}</p>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-lime">{formatPrice(product.price)}</span>
            {product.compareAtPrice && <s className="text-white/40">{formatPrice(product.compareAtPrice)}</s>}
          </div>

          <div className="mt-8 flex gap-2.5" aria-label="Time left in this deal">
            {["Days", "Hrs", "Min", "Sec"].map((label, i) => (
              <div key={label} className="w-[72px] rounded-2xl bg-white/[0.07] py-3.5 text-center ring-1 ring-white/10 md:w-20">
                <p className="text-[28px] font-extrabold tabular-nums leading-none">{parts[i]}</p>
                <p className="mt-1.5 text-[11px] uppercase tracking-wider text-white/50">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 max-w-sm">
            <div className="flex justify-between text-sm">
              <span className="text-white/60">Claimed: <strong className="text-white">{claimed}%</strong></span>
              <span className="text-white/60">Hurry, limited stock</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-lime" style={{ width: `${claimed}%` }} />
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="btn btn-lime mt-9 w-fit">
            Grab the deal <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
