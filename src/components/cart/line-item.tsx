"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { CartItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { Quantity } from "./quantity";

export function LineItem({ item, onNavigate }: { item: CartItem; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  return (
    <li className="flex gap-4 py-5">
      <Link href={`/products/${item.slug}`} onClick={onNavigate} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface">
        <Image src={item.image} alt={item.title} fill sizes="96px" className="object-contain p-2.5" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div>
            <Link href={`/products/${item.slug}`} onClick={onNavigate} className="text-[15px] font-semibold leading-snug hover:text-accent">
              {item.title}
            </Link>
            {item.option && <p className="mt-1 text-xs text-muted">{item.option}</p>}
            <p className="mt-1 text-xs text-muted">{formatPrice(item.price)} each</p>
          </div>
          <p className="text-sm font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3">
          <Quantity size="sm" value={item.quantity} max={item.maxQuantity} onChange={(n) => setQuantity(item.key, n)} />
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sale/10 hover:text-sale"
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
