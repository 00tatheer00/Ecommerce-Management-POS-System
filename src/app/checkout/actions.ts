"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/supabase/rest";
import { PRODUCTS_TAG } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/format";

export type CheckoutInput = {
  email: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  method: "standard" | "express";
  items: { productId: string; option?: string; quantity: number }[];
};

export type CheckoutResult = { error: string } | { number: string; total: number };

const EXPRESS_FEE = 600;

/**
 * Places a Cash on Delivery order. Prices and stock are checked inside the database (place_order),
 * so whatever the browser sends, customers pay the real price and can't buy more than is in stock.
 */
export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const items = input.items
    .filter((i) => i.productId && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20)
    .map((i) => ({ productId: i.productId, option: i.option ?? null, quantity: i.quantity }));
  if (items.length === 0) return { error: "Your cart is empty." };
  if (!input.email.includes("@") || !input.name.trim() || !input.address.trim() || !input.city.trim()) {
    return { error: "Please fill in your contact and delivery details." };
  }

  try {
    // Free standard delivery depends on the subtotal, so read the current prices first.
    const ids = [...new Set(items.map((i) => i.productId))].map((id) => `"${id.replace(/"/g, "")}"`).join(",");
    const rows = await db<{ id: string; price: number; options: Product["options"] | null }[]>(`products?select=id,price,options&id=in.(${ids})`);
    const unitPrice = (i: (typeof items)[number]) => {
      const p = rows.find((r) => r.id === i.productId);
      return p ? p.price + (p.options?.values.find((v) => v.label === i.option)?.priceDelta ?? 0) : 0;
    };
    const subtotal = items.reduce((s, i) => s + unitPrice(i) * i.quantity, 0);
    const shipping = input.method === "express" ? EXPRESS_FEE : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const [order] = await db<{ order_number: string; order_total: number }[]>("rpc/place_order", {
      method: "POST",
      body: {
        payload: {
          channel: "online",
          payment: "cod",
          customer: { name: input.name.trim(), email: input.email.trim(), phone: input.phone.trim(), city: input.city },
          address: `${input.address.trim()}, ${input.city}`,
          note: input.method === "express" ? "Express delivery" : null,
          shipping,
          items,
        },
      },
    });
    // Stock changed, so the storefront's cached catalog is refreshed.
    updateTag(PRODUCTS_TAG);
    return { number: order.order_number, total: order.order_total };
  } catch (error) {
    const message = (error as Error).message;
    console.error("[checkout] place_order failed:", message);
    if (/Not enough stock/i.test(message)) return { error: "Sorry, one of the items in your cart just sold out or has less stock than you asked for. Please update your cart." };
    return { error: "We couldn't place your order right now. Please try again in a moment." };
  }
}
