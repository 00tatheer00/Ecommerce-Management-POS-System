import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/cart-page-view";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your cart</h1>
      <CartPageView />
    </div>
  );
}
