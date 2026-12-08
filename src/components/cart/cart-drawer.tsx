"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShoppingBag, X } from "lucide-react";
import { useCart, selectCount, selectSubtotal } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { LineItem } from "./line-item";
import { ShippingProgress } from "./shipping-progress";

export function CartDrawer() {
  const { items, isOpen, close } = useCart();
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={close} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <h2 className="text-lg font-semibold">
            Your cart {count > 0 && <span className="font-normal text-neutral-500">({count})</span>}
          </h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-neutral-100">
              <ShoppingBag className="h-7 w-7 text-neutral-400" />
            </span>
            <p className="text-lg font-medium">Your cart is empty</p>
            <p className="text-sm text-neutral-500">Looks like you haven&apos;t added anything yet.</p>
            <Link href="/collections/all" onClick={close} className="btn btn-dark mt-2">
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-neutral-200 px-6 py-4">
              <ShippingProgress subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-6">
              {items.map((item) => (
                <LineItem key={item.key} item={item} onNavigate={close} />
              ))}
            </ul>
            <div className="border-t border-neutral-200 px-6 py-5">
              <div className="flex items-center justify-between text-base">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">Delivery calculated at checkout. Pay with Cash on Delivery.</p>
              <Link href="/checkout" onClick={close} className="btn btn-dark mt-4 w-full">
                Check out
              </Link>
              <Link href="/cart" onClick={close} className="mt-3 block text-center text-sm underline underline-offset-4">
                View cart
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
