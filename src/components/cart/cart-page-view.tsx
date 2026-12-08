"use client";

import Link from "next/link";
import { useCart, selectSubtotal } from "@/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice } from "@/lib/format";
import { LineItem } from "./line-item";
import { ShippingProgress } from "./shipping-progress";

export function CartPageView() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const subtotal = useCart(selectSubtotal);

  if (!hydrated) return <div className="mt-10 h-64 animate-pulse rounded-2xl bg-neutral-100" />;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-2xl bg-neutral-50 py-24 text-center">
        <p className="text-lg font-medium">Your cart is empty</p>
        <Link href="/collections/all" className="btn btn-dark mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
      <div>
        <div className="hidden justify-between border-b border-neutral-200 pb-3 text-xs uppercase tracking-[0.14em] text-neutral-500 md:flex">
          <span>Product</span>
          <span>Total</span>
        </div>
        <ul className="divide-y divide-neutral-100">
          {items.map((item) => (
            <LineItem key={item.key} item={item} />
          ))}
        </ul>
        <Link href="/collections/all" className="mt-6 inline-block text-sm underline underline-offset-4">
          Continue shopping
        </Link>
      </div>
      <aside className="h-fit rounded-2xl bg-neutral-50 p-6 lg:sticky lg:top-28">
        <ShippingProgress subtotal={subtotal} />
        <div className="mt-6 flex justify-between border-t border-neutral-200 pt-6 text-lg">
          <span>Subtotal</span>
          <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
        </div>
        <p className="mt-2 text-sm text-neutral-500">Tax included. Delivery calculated at checkout.</p>
        <label className="mt-6 block text-sm">
          <span className="mb-2 block">Order note</span>
          <textarea rows={3} className="field h-auto py-3" placeholder="Anything we should know?" />
        </label>
        <Link href="/checkout" className="btn btn-dark mt-6 w-full">Check out</Link>
      </aside>
    </div>
  );
}
