export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "completed" | "cancelled";
export type Channel = "online" | "pos";
export type PaymentMethod = "cod" | "cash" | "card";

export type OrderItem = {
  productId: string;
  title: string;
  image: string;
  option?: string;
  price: number;
  quantity: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
};

export type Order = {
  id: string;
  number: string;
  createdAt: string; // ISO
  channel: Channel;
  status: OrderStatus;
  payment: PaymentMethod;
  customerId: string | null; // null = walk-in POS customer
  address?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** POS cash sales: amount handed over and change returned. */
  tendered?: number;
  changeDue?: number;
  cashier?: string;
  /** Name/phone typed at the POS for customers without an account. */
  customerName?: string;
  customerPhone?: string;
  note?: string;
};

export type StoreSettings = {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  shippingFee: number;
  expressFee: number;
  freeShippingThreshold: number;
  lowStockThreshold: number;
  /** Receipt / tax details (FBR-style receipt). */
  ntn: string;
  strn: string;
  posId: string;
  /** Sales tax %, included in prices. */
  taxRate: number;
  receiptFooter: string;
};
