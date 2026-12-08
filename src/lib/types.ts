export type Category = {
  slug: string;
  title: string;
  description: string;
  /** Product photo used for the category tile. */
  image: string;
  tint: string;
};

export type OptionValue = { label: string; priceDelta: number };

export type Product = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: string; // Category.slug
  /** Prices are whole rupees (PKR). Store as integers, never floats. */
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sku: string;
  barcode: string;
  images: string[];
  description: string;
  warranty: string;
  returnPolicy: string;
  weight: number;
  dimensions: { width: number; height: number; depth: number };
  options?: { name: string; values: OptionValue[] };
  tags: ("featured" | "new" | "bestseller")[];
};

export type CartItem = {
  key: string; // productId + option
  productId: string;
  slug: string;
  title: string;
  image: string;
  option?: string;
  price: number;
  quantity: number;
  maxQuantity: number;
};
