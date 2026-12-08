import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function ProductGrid({ products, columns = 4 }: { products: Product[]; columns?: 3 | 4 }) {
  return (
    <ul
      className={
        columns === 4
          ? "grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4"
          : "grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-5 xl:grid-cols-3"
      }
    >
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
