"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { CartItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { ProductArt } from "@/components/product/product-art";
import { Quantity } from "./quantity";

export function LineItem({ item, onNavigate }: { item: CartItem; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  return (
    <li className="flex gap-4 py-5">
      <Link href={`/products/${item.slug}`} onClick={onNavigate} className="shrink-0">
        <ProductArt icon={item.icon} color={item.color.hex} size="sm" className="h-24 w-24 rounded-lg" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div>
            <Link href={`/products/${item.slug}`} onClick={onNavigate} className="text-[15px] leading-snug hover:underline underline-offset-4">
              {item.title}
            </Link>
            <p className="mt-1 text-xs text-neutral-500">
              {item.color.name}
              {item.option && ` / ${item.option}`}
            </p>
          </div>
          <p className="text-sm font-medium tabular-nums">{formatPrice(item.price * item.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center gap-3 pt-3">
          <Quantity size="sm" value={item.quantity} max={item.maxQuantity} onChange={(n) => setQuantity(item.key, n)} />
          <button
            type="button"
            className="p-1.5 text-neutral-400 hover:text-ink"
            onClick={() => remove(item.key)}
            aria-label={`Remove ${item.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </li>
  );
}
