import Link from "next/link";
import type { Product } from "@/lib/types";
import { discountPercent } from "@/lib/format";
import { ProductArt } from "./product-art";
import { QuickAdd } from "./quick-add";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";

export function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock === 0;
  const color = product.colors[0];

  return (
    <div className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-xl">
        <Link href={`/products/${product.slug}`} aria-label={product.title} tabIndex={-1}>
          <ProductArt
            icon={product.icon}
            color={color.hex}
            className="aspect-square transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {soldOut ? (
            <span className="badge bg-neutral-800 text-white">Sold out</span>
          ) : off > 0 ? (
            <span className="badge bg-sale text-white">-{off}%</span>
          ) : product.tags.includes("new") ? (
            <span className="badge bg-accent text-white">New</span>
          ) : null}
        </div>
        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 max-md:hidden">
            <QuickAdd product={product} />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">{product.brand}</p>
        <h3 className="text-[15px] leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">
            {product.title}
          </Link>
        </h3>
        <Stars rating={product.rating} count={product.reviewCount} size={12} />
        <Price price={product.price} compareAt={product.compareAtPrice} className="mt-auto pt-1" />
        {product.colors.length > 1 && (
          <div className="flex gap-1.5 pt-1" aria-label={`${product.colors.length} colors`}>
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
