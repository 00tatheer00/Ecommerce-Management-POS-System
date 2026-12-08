"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/lib/types";

const ProductsContext = createContext<Product[]>([]);

/** Gives client components (header search, wishlist, search page) the live catalog read on the server. */
export function StoreDataProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <ProductsContext.Provider value={products}>{children}</ProductsContext.Provider>;
}

export const useProducts = () => useContext(ProductsContext);
