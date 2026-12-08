import { db, dbConfigured, DbError } from "@/lib/supabase/rest";
import { defaultSettings, toOrder, toProduct, type OrderRow, type ProductRow } from "@/lib/supabase/mappers";
import type { Customer, StoreSettings } from "./types";
import { emptyAdminData, type AdminData } from "./admin-data-shape";

/** Everything the admin panel shows, read fresh from Supabase on every request. */
export async function loadAdminData(): Promise<AdminData> {
  const now = Date.now();
  if (!dbConfigured()) {
    return { ...emptyAdminData, now, dbError: "Supabase isn't configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY." };
  }
  try {
    const [products, orders, customers, settings] = await Promise.all([
      db<ProductRow[]>("products?order=created_at.desc,title.asc"),
      db<OrderRow[]>("orders?select=*,order_items(*)&order=created_at.desc&limit=5000"),
      db<Customer[]>("customers?select=id,name,email,phone,city&order=name.asc"),
      db<{ data: StoreSettings }[]>("settings?id=eq.1"),
    ]);
    return {
      products: products.map(toProduct),
      orders: orders.map(toOrder),
      customers,
      settings: { ...defaultSettings, ...settings[0]?.data },
      dbError: null,
      now,
    };
  } catch (error) {
    const message = (error as Error).message;
    const missing = error instanceof DbError && (error.status === 404 || /does not exist|schema cache/i.test(message));
    return {
      ...emptyAdminData,
      now,
      dbError: missing
        ? "The database tables don't exist yet. Run supabase/migrations/0001_init.sql in the Supabase SQL Editor, then the seed script."
        : `Couldn't read the database: ${message}`,
    };
  }
}
