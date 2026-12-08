import type { Category, Product } from "./types";
import catalog from "./catalog.json";

/**
 * Product catalog for the frontend phase.
 * Source: real electronics listings from the free DummyJSON dataset, with photos saved in /public/products.
 * Prices converted to PKR. In the next phase this data moves into Supabase.
 */
export const products = catalog as Product[];

export const categories: Category[] = [
  { slug: "smartphones", title: "Smartphones", description: "Flagships, mid-rangers and everything between.", image: "/products/iphone-13-pro/3.webp", tint: "#e9eefb" },
  { slug: "laptops", title: "Laptops", description: "Ultrabooks and creator machines.", image: "/products/apple-macbook-pro-14-inch-space-grey/1.webp", tint: "#efeef3" },
  { slug: "tablets", title: "Tablets", description: "Big screens that go anywhere.", image: "/products/ipad-mini-2021-starlight/1.webp", tint: "#fdf1e7" },
  { slug: "audio", title: "Audio & Speakers", description: "Headphones, earbuds and smart speakers.", image: "/products/apple-airpods-max-silver/1.webp", tint: "#eaf4ef" },
  { slug: "accessories", title: "Watches & Accessories", description: "Smartwatches, chargers, cases and more.", image: "/products/apple-watch-series-4-gold/1.webp", tint: "#f6ecef" },
];

/** Collections that aren't categories: built from tags or prices, like Shopify smart collections. */
export const smartCollections = [
  { slug: "all", title: "All products", description: "Every gadget in the store." },
  { slug: "new-arrivals", title: "New arrivals", description: "The latest drops, fresh in this week." },
  { slug: "best-sellers", title: "Best sellers", description: "What everyone is adding to cart." },
  { slug: "sale", title: "Sale", description: "Big savings on top gadgets, while stock lasts." },
];

export const brands = [...new Set(products.map((p) => p.brand))].sort();

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCollection(slug: string) {
  return categories.find((c) => c.slug === slug) ?? smartCollections.find((c) => c.slug === slug);
}

export function isOnSale(p: Product) {
  return p.compareAtPrice !== undefined && p.compareAtPrice > p.price;
}

export function getCollectionProducts(slug: string) {
  switch (slug) {
    case "all":
      return products;
    case "new-arrivals":
      return products.filter((p) => p.tags.includes("new"));
    case "best-sellers":
      return products.filter((p) => p.tags.includes("bestseller"));
    case "sale":
      return products.filter(isOnSale);
    default:
      return products.filter((p) => p.category === slug);
  }
}

export function countInCategory(slug: string) {
  return products.filter((p) => p.category === slug).length;
}

export function getProductsByTag(tag: Product["tags"][number]) {
  return products.filter((p) => p.tags.includes(tag));
}

export function getRelated(product: Product, count = 4) {
  const same = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category && p.tags.includes("bestseller"));
  return [...same, ...others].slice(0, count);
}

export function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter((p) =>
    [p.title, p.brand, p.category, p.description].some((field) => field.toLowerCase().includes(q)),
  );
}
