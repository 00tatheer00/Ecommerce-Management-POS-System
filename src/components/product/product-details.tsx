"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Check, ChevronDown, ShieldCheck, Truck } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { discountPercent, FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { ProductArt } from "./product-art";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";
import { Quantity } from "@/components/cart/quantity";

const angles = [0, -14, 14, 28];

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [color, setColor] = useState(product.colors[0]);
  const [option, setOption] = useState(product.options?.values[0]);
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState(0);
  const soldOut = product.stock === 0;
  const off = discountPercent(product.price, product.compareAtPrice);

  const addToCart = () =>
    add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      icon: product.icon,
      color,
      option,
      price: product.price,
      quantity,
      maxQuantity: product.stock,
    });

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden rounded-2xl">
          <ProductArt icon={product.icon} color={color.hex} angle={angles[view]} size="lg" className="aspect-square" />
          {off > 0 && !soldOut && <span className="badge absolute left-4 top-4 bg-sale text-white">Save {off}%</span>}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3">
          {angles.map((a, i) => (
            <button
              key={a}
              type="button"
              onClick={() => setView(i)}
              aria-label={`View ${i + 1}`}
              aria-current={view === i}
              className={clsx(
                "overflow-hidden rounded-xl ring-offset-2 transition",
                view === i ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100",
              )}
            >
              <ProductArt icon={product.icon} color={color.hex} angle={a} size="sm" className="aspect-square" />
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">{product.brand}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{product.title}</h1>
        <a href="#reviews" className="mt-3 inline-block">
          <Stars rating={product.rating} count={product.reviewCount} />
        </a>
        <Price price={product.price} compareAt={product.compareAtPrice} size="lg" className="mt-5" />
        <p className="mt-1 text-sm text-neutral-500">Tax included. Delivery calculated at checkout.</p>

        <p className="mt-6 text-[15px] leading-relaxed text-neutral-700">{product.short}</p>

        <div className="mt-8 space-y-6">
          <fieldset>
            <legend className="mb-3 text-sm">
              Color: <span className="font-medium">{color.name}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={c.name}
                  aria-pressed={c.name === color.name}
                  className={clsx(
                    "h-10 w-10 rounded-full ring-offset-2 transition",
                    c.name === color.name ? "ring-2 ring-ink" : "ring-1 ring-black/15 hover:ring-black/40",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </fieldset>

          {product.options && (
            <fieldset>
              <legend className="mb-3 text-sm">
                {product.options.name}: <span className="font-medium">{option}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.options.values.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setOption(v)}
                    aria-pressed={v === option}
                    className={clsx(
                      "rounded-full border px-5 py-2.5 text-sm transition",
                      v === option ? "border-ink bg-ink text-white" : "border-neutral-300 hover:border-ink",
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <p className="mb-3 text-sm">Quantity</p>
            <Quantity value={quantity} max={Math.max(product.stock, 1)} onChange={(n) => setQuantity(Math.max(1, n))} />
          </div>

          <StockNote stock={product.stock} />

          <div className="space-y-3">
            <button type="button" className="btn btn-outline w-full" disabled={soldOut} onClick={addToCart}>
              {soldOut ? "Sold out" : "Add to cart"}
            </button>
            {!soldOut && (
              <button
                type="button"
                className="btn btn-dark w-full"
                onClick={() => {
                  addToCart();
                  useCart.getState().close();
                  router.push("/checkout");
                }}
              >
                Buy it now
              </button>
            )}
          </div>

          <ul className="grid gap-3 rounded-2xl bg-neutral-50 p-5 text-sm">
            <li className="flex items-center gap-3"><Truck className="h-5 w-5 text-accent" /> Free delivery over {formatPrice(FREE_SHIPPING_THRESHOLD)}, arrives in 2–4 days</li>
            <li className="flex items-center gap-3"><Banknote className="h-5 w-5 text-accent" /> Cash on Delivery available</li>
            <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-accent" /> 1-year official warranty</li>
          </ul>
        </div>

        <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
          <Accordion title="Description" defaultOpen>
            <p>{product.description}</p>
          </Accordion>
          <Accordion title="Key features">
            <ul className="space-y-2">
              {product.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {f}
                </li>
              ))}
            </ul>
          </Accordion>
          <Accordion title="Specifications">
            <dl className="divide-y divide-neutral-100">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[140px_1fr] gap-4 py-2.5">
                  <dt className="text-neutral-500">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p>
              Orders are dispatched within 24 hours and delivered in 2–4 working days. Pay in cash when your order arrives.
              Unused items can be returned within 7 days in original packaging.
            </p>
          </Accordion>
        </div>
      </div>
    </div>
  );
}

function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <p className="text-sm text-neutral-500">Currently out of stock.</p>;
  const low = stock <= 5;
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className={clsx("h-2.5 w-2.5 rounded-full", low ? "animate-pulse bg-amber-500" : "bg-emerald-500")} />
      {low ? `Low stock: only ${stock} left` : "In stock, ready to ship"}
    </p>
  );
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-6 text-[15px] leading-relaxed text-neutral-700">{children}</div>
    </details>
  );
}
