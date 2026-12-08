import { cacheLife, cacheTag } from "next/cache";
import { db, dbConfigured } from "@/lib/supabase/rest";
import { toProduct, type ProductRow } from "@/lib/supabase/mappers";
import { seedProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

/** Cache tag for everything that reads the catalog. Admin Server Actions call updateTag(PRODUCTS_TAG). */
export const PRODUCTS_TAG = "products";

/**
 * Active products for the storefront, read from Supabase and cached.
 * Any change saved in the admin panel invalidates this cache straight away.
 * Falls back to the bundled seed catalog when the database isn't set up yet.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  if (!dbConfigured()) {
    cacheLife("minutes");
    return seedProducts;
  }
  try {
    const rows = await db<ProductRow[]>("products?is_active=eq.true&order=created_at.desc,title.asc");
    cacheLife("hours");
    return rows.map(toProduct);
  } catch (error) {
    console.error("[catalog] Supabase read failed, using the seed catalog:", (error as Error).message);
    cacheLife("minutes");
    return seedProducts;
  }
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}
