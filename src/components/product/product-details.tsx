"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, ChevronDown, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { discountPercent, FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";
import { Quantity } from "@/components/cart/quantity";
import { WishlistButton } from "./card-actions";

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [option, setOption] = useState(product.options?.values[0]);
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const soldOut = product.stock === 0;

  const delta = option?.priceDelta ?? 0;
  const price = product.price + delta;
  const compareAt = product.compareAtPrice ? product.compareAtPrice + delta : undefined;
  const off = discountPercent(price, compareAt);

  const addToCart = () =>
    add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0],
      option: option?.label,
      price,
      quantity,
      maxQuantity: product.stock,
    });

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-40 lg:self-start">
        <div className="flex flex-col-reverse gap-3 md:flex-row">
          {product.images.length > 1 && (
            <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setView(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={view === i}
                  className={clsx(
                    "relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl bg-surface transition",
                    view === i ? "ring-2 ring-ink" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-contain p-2" />
                </button>
              ))}
            </div>
          )}
          <div
            className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[28px] bg-surface"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseLeave={() => setZoom(null)}
          >
            <Image
              key={product.images[view]}
              src={product.images[view]}
              alt={product.title}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain p-[10%] transition-transform duration-200 animate-fade-in"
              style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
            <div className="pointer-events-none absolute left-5 top-5 flex gap-2">
              {off > 0 && !soldOut && <span className="badge bg-sale text-white">Save {off}%</span>}
              {product.tags.includes("new") && <span className="badge bg-lime text-ink">NEW</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold uppercase tracking-wider">{product.brand}</span>
          <a href="#reviews"><Stars rating={product.rating} count={product.reviewCount} /></a>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] md:text-[44px]">{product.title}</h1>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Price price={price} compareAt={compareAt} size="lg" />
          {off > 0 && compareAt && (
            <span className="rounded-full bg-sale/10 px-3 py-1 text-sm font-semibold text-sale">You save {formatPrice(compareAt - price)}</span>
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted">Tax included. Pay with Cash on Delivery.</p>

        <p className="mt-6 text-[15px] leading-relaxed text-ink/75">{product.description}</p>

        <div className="mt-8 space-y-7 border-t border-line pt-8">
          {product.options && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">
                {product.options.name}: <span className="font-normal text-muted">{option?.label}</span>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {product.options.values.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setOption(v)}
                    aria-pressed={v.label === option?.label}
                    className={clsx(
                      "rounded-2xl border px-5 py-3 text-left text-sm transition",
                      v.label === option?.label ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
                    )}
                  >
                    <span className="block font-semibold">{v.label}</span>
                    <span className={clsx("block text-xs", v.label === option?.label ? "text-white/70" : "text-muted")}>
                      {formatPrice(product.price + v.priceDelta)}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <StockNote stock={product.stock} />

          <div className="flex flex-wrap gap-3">
            <Quantity value={quantity} max={Math.max(product.stock, 1)} onChange={(n) => setQuantity(Math.max(1, n))} />
            <button type="button" className="btn btn-outline h-12 flex-1" disabled={soldOut} onClick={addToCart}>
              {soldOut ? "Sold out" : "Add to cart"}
            </button>
            <WishlistButton productId={product.id} size="lg" />
          </div>
          {!soldOut && (
            <button
              type="button"
              className="btn btn-dark h-14 w-full text-base"
              onClick={() => {
                addToCart();
                useCart.getState().close();
                router.push("/checkout");
              }}
            >
              Buy it now · {formatPrice(price * quantity)}
            </button>
          )}

          <ul className="grid grid-cols-2 gap-3 text-sm">
            {[
              { Icon: Truck, title: "Free delivery", text: `Over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
              { Icon: Banknote, title: "Cash on Delivery", text: "Pay at your door" },
              { Icon: ShieldCheck, title: "Warranty", text: product.warranty },
              { Icon: RotateCcw, title: "Returns", text: product.returnPolicy },
            ].map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3 rounded-2xl bg-surface p-4">
                <Icon className="h-5 w-5 shrink-0 text-accent" />
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-xs text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 divide-y divide-line border-y border-line">
          <Accordion title="Specifications" defaultOpen>
            <dl className="divide-y divide-line">
              {[
                ["Brand", product.brand],
                ["Model / SKU", product.sku],
                ["Barcode", product.barcode],
                ["Weight", `${product.weight} g`],
                ["Dimensions", `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`],
                ["Warranty", product.warranty],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[140px_1fr] gap-4 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p>
              Orders are dispatched within 24 hours and delivered in 2–4 working days. Pay in cash when your order
              arrives. {product.returnPolicy} on unused items in original packaging.
            </p>
          </Accordion>
        </div>
      </div>
    </div>
  );
}

function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <p className="text-sm font-medium text-muted">Currently out of stock.</p>;
  const low = stock <= 5;
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className={clsx("relative flex h-2.5 w-2.5", low ? "text-amber-500" : "text-emerald-500")}>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-50" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-current" />
        </span>
        {low ? `Hurry, only ${stock} left in stock` : "In stock, ready to ship"}
      </p>
      {low && (
        <div className="mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-amber-500" style={{ width: `${stock * 15}%` }} />
        </div>
      )}
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-6 text-[15px] leading-relaxed text-ink/75">{children}</div>
    </details>
  );
}
