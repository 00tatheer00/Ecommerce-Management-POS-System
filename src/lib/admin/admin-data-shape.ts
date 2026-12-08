import { defaultSettings } from "@/lib/supabase/mappers";
import type { Product } from "@/lib/types";
import type { Customer, Order, StoreSettings } from "./types";

export type AdminData = {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  settings: StoreSettings;
  /** Why the database couldn't be read, if it couldn't. */
  dbError: string | null;
  /** Server time when the data was read (ms). */
  now: number;
};

export const emptyAdminData: AdminData = { products: [], orders: [], customers: [], settings: defaultSettings, dbError: null, now: 0 };
