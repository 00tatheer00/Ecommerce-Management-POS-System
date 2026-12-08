"use client";

import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/use-hydrated";

export function CardActions({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const needsChoice = Boolean(product.options);

  const quickAdd = () =>
    add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0],
      price: product.price,
      quantity: 1,
      maxQuantity: product.stock,
    });

  return (
    <>
      {/* Desktop: full-width button slides up on hover */}
      <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 md:block">
        {needsChoice ? (
          <Link href={`/products/${product.slug}`} className="btn btn-light h-11 w-full text-sm">
            Choose options
          </Link>
        ) : (
          <button type="button" className="btn btn-light h-11 w-full text-sm" onClick={quickAdd}>
            Add to cart
          </button>
        )}
      </div>
      {/* Mobile: compact round button */}
      {needsChoice ? (
        <Link
          href={`/products/${product.slug}`}
          aria-label={`Choose options for ${product.title}`}
          className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-white shadow-md md:hidden"
        >
          <Plus className="h-4 w-4" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`Add ${product.title} to cart`}
          className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-white shadow-md md:hidden"
        >
          <Plus className="h-4 w-4" />
        </button>
      )}
    </>
  );
}

export function WishlistButton({ productId, className, size = "sm" }: { productId: string; className?: string; size?: "sm" | "lg" }) {
  const hydrated = useHydrated();
  const active = useWishlist((s) => s.ids.includes(productId));
  const toggle = useWishlist((s) => s.toggle);
  const on = hydrated && active;

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      className={clsx(
        "grid place-items-center rounded-full bg-white transition hover:scale-110",
        size === "sm" ? "h-9 w-9 shadow-sm" : "h-12 w-12 border border-line",
        className,
      )}
    >
      <Heart className={clsx(size === "sm" ? "h-4 w-4" : "h-5 w-5", on ? "fill-sale text-sale" : "text-ink")} />
    </button>
  );
}
