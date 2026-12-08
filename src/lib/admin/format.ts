import { formatPrice } from "@/lib/format";
import type { OrderStatus } from "./types";

export { formatPrice };

export function formatCompact(n: number) {
  if (n >= 1e7) return `Rs. ${(n / 1e7).toFixed(2)}Cr`;
  if (n >= 1e5) return `Rs. ${(n / 1e5).toFixed(1)}L`;
  if (n >= 1e3) return `Rs. ${(n / 1e3).toFixed(0)}K`;
  return `Rs. ${n}`;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Karachi" });
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Karachi" });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));

export const statusMeta: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  confirmed: { label: "Confirmed", className: "bg-sky-50 text-sky-800 ring-sky-200" },
  shipped: { label: "Shipped", className: "bg-violet-50 text-violet-800 ring-violet-200" },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700 ring-red-200" },
};

export const onlineFlow: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];
