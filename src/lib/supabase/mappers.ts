import type { Product } from "@/lib/types";
import type { Customer, Order, StoreSettings } from "@/lib/admin/types";

/** Row shapes as stored in Postgres (snake_case). */
export type ProductRow = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: string;
  price: number;
  compare_at_price: number | null;
  rating: number;
  review_count: number;
  stock: number;
  sku: string;
  barcode: string;
  images: string[];
  description: string;
  warranty: string;
  return_policy: string;
  weight: number;
  dimensions: Product["dimensions"];
  options: Product["options"] | null;
  tags: Product["tags"];
  is_active?: boolean;
};

export const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  brand: r.brand,
  category: r.category,
  price: r.price,
  ...(r.compare_at_price != null && { compareAtPrice: r.compare_at_price }),
  rating: Number(r.rating),
  reviewCount: r.review_count,
  stock: r.stock,
  sku: r.sku,
  barcode: r.barcode,
  images: r.images,
  description: r.description,
  warranty: r.warranty,
  returnPolicy: r.return_policy,
  weight: Number(r.weight),
  dimensions: r.dimensions,
  ...(r.options && { options: r.options }),
  tags: r.tags,
});

export const fromProduct = (p: Product): ProductRow => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  brand: p.brand,
  category: p.category,
  price: p.price,
  compare_at_price: p.compareAtPrice ?? null,
  rating: p.rating,
  review_count: p.reviewCount,
  stock: p.stock,
  sku: p.sku,
  barcode: p.barcode,
  images: p.images,
  description: p.description,
  warranty: p.warranty,
  return_policy: p.returnPolicy,
  weight: p.weight,
  dimensions: p.dimensions,
  options: p.options ?? null,
  tags: p.tags,
});

export type OrderRow = {
  id: string;
  number: string;
  created_at: string;
  channel: Order["channel"];
  status: Order["status"];
  payment: Order["payment"];
  customer_id: string | null;
  address: string | null;
  subtotal: number;
  discount?: number;
  shipping: number;
  total: number;
  tendered?: number | null;
  change_due?: number | null;
  cashier?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  note?: string | null;
  order_items: { product_id: string | null; title: string; image: string; option: string | null; price: number; quantity: number }[];
};

export const toOrder = (r: OrderRow): Order => ({
  id: r.id,
  number: r.number,
  createdAt: r.created_at,
  channel: r.channel,
  status: r.status,
  payment: r.payment,
  customerId: r.customer_id,
  ...(r.address && { address: r.address }),
  items: r.order_items.map((i) => ({
    productId: i.product_id ?? "",
    title: i.title,
    image: i.image,
    ...(i.option && { option: i.option }),
    price: i.price,
    quantity: i.quantity,
  })),
  subtotal: r.subtotal,
  discount: r.discount ?? 0,
  shipping: r.shipping,
  total: r.total,
  ...(r.tendered != null && { tendered: r.tendered }),
  ...(r.change_due != null && { changeDue: r.change_due }),
  ...(r.cashier && { cashier: r.cashier }),
  ...(r.customer_name && { customerName: r.customer_name }),
  ...(r.customer_phone && { customerPhone: r.customer_phone }),
  ...(r.note && { note: r.note }),
});

export type CustomerRow = Customer;

export const defaultSettings: StoreSettings = {
  storeName: "Voltix",
  phone: "0300 0000000",
  email: "hello@voltix.example",
  address: "Main Boulevard, Gulberg, Lahore",
  shippingFee: 250,
  expressFee: 600,
  freeShippingThreshold: 10000,
  lowStockThreshold: 5,
  ntn: "",
  strn: "",
  posId: "",
  taxRate: 18,
  receiptFooter: "Thank you for shopping at Voltix! Exchange within 7 days with receipt.",
};
