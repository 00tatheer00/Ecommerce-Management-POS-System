"use server";

import { cookies } from "next/headers";
import { refresh, updateTag } from "next/cache";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin/auth";
import { db } from "@/lib/supabase/rest";
import { fromProduct } from "@/lib/supabase/mappers";
import { PRODUCTS_TAG } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import type { OrderStatus, StoreSettings } from "@/lib/admin/types";

export type ActionResult = { error?: string };

// Server Actions can be called directly, so each one checks the admin cookie itself.
async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token !== (await adminToken())) throw new Error("Not signed in as admin.");
}

async function run(work: () => Promise<unknown>, { catalog = false } = {}): Promise<ActionResult> {
  try {
    await requireAdmin();
    await work();
  } catch (error) {
    return { error: friendly((error as Error).message) };
  }
  // The storefront's cached catalog is dropped so shoppers see the change on their next visit.
  if (catalog) updateTag(PRODUCTS_TAG);
  refresh();
  return {};
}

function friendly(message: string) {
  if (/products_slug_key/.test(message)) return "Another product already uses this URL slug. Change the title or slug.";
  if (/products_category_fkey/.test(message)) return "That category doesn't exist in the database.";
  return message;
}

const statuses: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "completed", "cancelled"];

export async function saveProduct(product: Product) {
  return run(
    () =>
      db("products?on_conflict=id", {
        method: "POST",
        body: { ...fromProduct(product), updated_at: new Date().toISOString() },
        prefer: "resolution=merge-duplicates,return=minimal",
      }),
    { catalog: true },
  );
}

export async function deleteProduct(id: string) {
  return run(() => db(`products?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" }), { catalog: true });
}

export async function adjustStock(id: string, delta: number) {
  if (!Number.isInteger(delta) || delta === 0) return { error: "Invalid amount." };
  return run(() => db("rpc/adjust_stock", { method: "POST", body: { p_product_id: id, p_delta: delta } }), { catalog: true });
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  if (!statuses.includes(status)) return { error: "Invalid status." };
  // set_order_status puts stock back when an order is cancelled (and takes it out again if reopened).
  return run(
    async () => {
      try {
        await db("rpc/set_order_status", { method: "POST", body: { p_order_id: id, p_status: status } });
      } catch (error) {
        // Before migration 0003 the function doesn't exist yet: fall back to a plain update.
        if (!/set_order_status|PGRST202|Could not find the function/i.test((error as Error).message)) throw error;
        await db(`orders?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
      }
    },
    { catalog: true },
  );
}

export async function saveSettings(settings: StoreSettings) {
  return run(() =>
    db("settings?on_conflict=id", { method: "POST", body: { id: 1, data: settings }, prefer: "resolution=merge-duplicates,return=minimal" }),
  );
}
