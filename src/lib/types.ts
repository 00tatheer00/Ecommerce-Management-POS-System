export type IconKey =
  | "phone"
  | "headphones"
  | "earbuds"
  | "speaker"
  | "watch"
  | "laptop"
  | "tablet"
  | "gamepad"
  | "camera"
  | "drone"
  | "keyboard"
  | "mouse"
  | "charger"
  | "cable"
  | "monitor"
  | "router"
  | "tv";

export type ColorOption = { name: string; hex: string };

export type Category = {
  slug: string;
  title: string;
  description: string;
  icon: IconKey;
  tint: string; // background tint for tiles
};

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
  icon: IconKey;
  colors: ColorOption[];
  options?: { name: string; values: string[] };
  short: string;
  description: string;
  features: string[];
  specs: Record<string, string>;
  tags: ("featured" | "new" | "bestseller")[];
};

export type CartItem = {
  key: string; // productId + variant
  productId: string;
  slug: string;
  title: string;
  icon: IconKey;
  color: ColorOption;
  option?: string;
  price: number;
  quantity: number;
  maxQuantity: number;
};
