"use server";

import { cookies } from "next/headers";
import { refresh, updateTag } from "next/cache";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin/auth";
import { db } from "@/lib/supabase/rest";
import { toOrder, type OrderRow } from "@/lib/supabase/mappers";
import { PRODUCTS_TAG } from "@/lib/catalog";
import type { Order } from "@/lib/admin/types";

export type PosSaleInput = {
  items: { productId: string; option?: string; quantity: number }[];
  payment: "cash" | "card";
  discount: number;
  tendered?: number;
  customer?: { name?: string; phone?: string };
  cashier: string;
};

export type PosSaleResult = { order: Order } | { error: string };

/** Completes a POS sale: prices and stock are checked in the database (place_order). */
export async function completeSale(input: PosSaleInput): Promise<PosSaleResult> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token !== (await adminToken())) return { error: "Your session expired. Sign in again." };

  const items = input.items.filter((i) => i.productId && Number.isInteger(i.quantity) && i.quantity > 0);
  if (items.length === 0) return { error: "The cart is empty." };

  try {
    const [placed] = await db<{ order_id: string }[]>("rpc/place_order", {
      method: "POST",
      body: {
        payload: {
          channel: "pos",
          payment: input.payment,
          discount: Math.max(0, Math.round(input.discount || 0)),
          tendered: input.payment === "cash" && input.tendered ? Math.round(input.tendered) : null,
          cashier: input.cashier.slice(0, 60),
          customer: { name: input.customer?.name?.trim().slice(0, 80) ?? "", phone: input.customer?.phone?.trim().slice(0, 20) ?? "" },
          items: items.map((i) => ({ productId: i.productId, option: i.option ?? null, quantity: i.quantity })),
        },
      },
    });
    const [row] = await db<OrderRow[]>(`orders?id=eq.${placed.order_id}&select=*,order_items(*)`);
    updateTag(PRODUCTS_TAG);
    refresh();
    return { order: toOrder(row) };
  } catch (error) {
    const message = (error as Error).message;
    console.error("[pos] sale failed:", message);
    if (/Not enough stock/i.test(message)) return { error: "Not enough stock for one of the items. Refresh and check quantities." };
    if (/tendered is less/i.test(message)) return { error: "Cash received is less than the total." };
    return { error: `Sale failed: ${message}` };
  }
}
