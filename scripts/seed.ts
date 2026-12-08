/**
 * Seeds Supabase with the catalog, categories, settings and (once) sample customers and orders.
 * Safe to run again: categories, products and settings are upserted; sample orders are only added
 * when the orders table is empty.
 *
 *   SUPABASE_URL=... SUPABASE_SECRET_KEY=... npm run db:seed
 */
import { randomUUID } from "node:crypto";
import { categories, seedProducts } from "../src/lib/data";
import { customers, seedOrders } from "../src/lib/admin/mock";
import { defaultSettings, fromProduct } from "../src/lib/supabase/mappers";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY first.");

async function rest<T>(path: string, method = "GET", body?: unknown, prefer?: string): Promise<T> {
  const headers: Record<string, string> = { apikey: key!, "Content-Type": "application/json" };
  if (key!.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(`${url}/rest/v1/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text}`);
  return (text ? JSON.parse(text) : null) as T;
}

const upsert = (table: string, rows: unknown[], onConflict: string) =>
  rest(`${table}?on_conflict=${onConflict}`, "POST", rows, "resolution=merge-duplicates,return=minimal");

async function main() {
  await upsert("categories", categories.map((c, sort) => ({ ...c, sort })), "slug");
  console.log(`✓ ${categories.length} categories`);

  // Stagger created_at so "newest first" keeps the catalog's original order.
  const base = Date.parse("2026-11-01T00:00:00Z");
  await upsert(
    "products",
    seedProducts.map((p, i) => ({ ...fromProduct(p), created_at: new Date(base - i * 60000).toISOString() })),
    "id",
  );
  console.log(`✓ ${seedProducts.length} products`);

  const settings = await rest<unknown[]>("settings?id=eq.1");
  if (settings.length === 0) await rest("settings", "POST", { id: 1, data: defaultSettings });
  console.log("✓ settings");

  const existing = await rest<unknown[]>("orders?select=id&limit=1");
  if (existing.length > 0) {
    console.log("• orders table already has data, skipping sample orders");
    return;
  }

  const saved = await rest<{ id: string; email: string }[]>(
    "customers?on_conflict=email",
    "POST",
    customers.map(({ name, email, phone, city }) => ({ name, email, phone, city })),
    "resolution=merge-duplicates,return=representation",
  );
  const customerId = new Map(customers.map((c) => [c.id, saved.find((s) => s.email === c.email)!.id]));
  console.log(`✓ ${saved.length} customers`);

  const orders = seedOrders.map((o) => ({ ...o, dbId: randomUUID() }));
  await rest(
    "orders",
    "POST",
    orders.map((o) => ({
      id: o.dbId,
      number: o.number,
      created_at: o.createdAt,
      channel: o.channel,
      status: o.status,
      payment: o.payment,
      customer_id: o.customerId ? customerId.get(o.customerId) : null,
      address: o.address ?? null,
      subtotal: o.subtotal,
      shipping: o.shipping,
      total: o.total,
    })),
    "return=minimal",
  );
  await rest(
    "order_items",
    "POST",
    orders.flatMap((o) =>
      o.items.map((i) => ({ order_id: o.dbId, product_id: i.productId, title: i.title, image: i.image, option: i.option ?? null, price: i.price, quantity: i.quantity })),
    ),
    "return=minimal",
  );
  console.log(`✓ ${orders.length} sample orders`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
