"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { products as catalog } from "@/lib/data";
import { seedOrders } from "@/lib/admin/mock";
import type { Product } from "@/lib/types";
import type { Order, OrderStatus, StoreSettings } from "@/lib/admin/types";

export const defaultSettings: StoreSettings = {
  storeName: "Voltix",
  phone: "0300 0000000",
  email: "hello@voltix.example",
  address: "Main Boulevard, Gulberg, Lahore",
  shippingFee: 250,
  expressFee: 600,
  freeShippingThreshold: 10000,
  lowStockThreshold: 5,
};

type AdminState = {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  saveSettings: (settings: StoreSettings) => void;
  reset: () => void;
};

/**
 * Admin data lives in the browser for now (localStorage), seeded with the catalog and sample orders.
 * Next phase: these actions become Supabase queries / Server Actions.
 */
export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      products: catalog,
      orders: seedOrders,
      settings: defaultSettings,
      saveProduct: (product) =>
        set((s) => ({
          products: s.products.some((p) => p.id === product.id)
            ? s.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...s.products],
        })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
      adjustStock: (id, delta) =>
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)),
        })),
      setOrderStatus: (id, status) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) })),
      saveSettings: (settings) => set({ settings }),
      reset: () => set({ products: catalog, orders: seedOrders, settings: defaultSettings }),
    }),
    {
      name: "voltix-admin",
      // Rehydrated after mount (see AdminShell) so the first client render matches the server HTML.
      skipHydration: true,
    },
  ),
);

const subscribeHydration = (cb: () => void) => useAdmin.persist.onFinishHydration(cb);

/** True once saved admin data has been loaded from localStorage. */
export function useAdminHydrated() {
  return useSyncExternalStore(subscribeHydration, () => useAdmin.persist.hasHydrated(), () => false);
}
