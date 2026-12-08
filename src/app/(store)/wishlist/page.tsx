import type { Metadata } from "next";
import { WishlistView } from "@/components/product/wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">Wishlist</h1>
      <WishlistView />
    </div>
  );
}
