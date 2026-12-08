"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { useCart } from "@/store/cart";

export function QuickAdd({ product }: { product: Product }) {
  const add = useCart((s) => s.add);

  // Products with options (storage, size…) need a choice first, so send them to the product page.
  if (product.options) {
    return (
      <Link href={`/products/${product.slug}`} className="btn btn-light w-full">
        Choose options
      </Link>
    );
  }

  return (
    <button
      type="button"
      className="btn btn-light w-full"
      onClick={() =>
        add({
          productId: product.id,
          slug: product.slug,
          title: product.title,
          icon: product.icon,
          color: product.colors[0],
          price: product.price,
          quantity: 1,
          maxQuantity: product.stock,
        })
      }
    >
      Quick add
    </button>
  );
}
