"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useProducts } from "@/components/store-data";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductGrid } from "./product-grid";

export function WishlistView() {
  const hydrated = useHydrated();
  const products = useProducts();
  const ids = useWishlist((s) => s.ids);

  if (!hydrated) return <div className="mt-10 h-64 animate-pulse rounded-3xl bg-surface" />;

  const saved = products.filter((p) => ids.includes(p.id));
  if (saved.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-[28px] bg-surface py-24 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-white"><Heart className="h-7 w-7" /></span>
        <p className="mt-5 text-xl font-bold">Your wishlist is empty</p>
        <p className="mt-2 text-muted">Tap the heart on any product to save it for later.</p>
        <Link href="/collections/all" className="btn btn-dark mt-7">Discover products</Link>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <p className="mb-6 text-muted">{saved.length} saved {saved.length === 1 ? "item" : "items"}</p>
      <ProductGrid products={saved} />
    </div>
  );
}
