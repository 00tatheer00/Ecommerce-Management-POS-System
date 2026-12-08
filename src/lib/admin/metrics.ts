import type { Order } from "./types";
import type { Product } from "@/lib/types";

const DAY = 86400000;
const PKT = 5 * 3600000; // Pakistan is UTC+5, no DST

/** Day index in Pakistan time, so "today" matches the shop's calendar. */
const dayKey = (t: number) => Math.floor((t + PKT) / DAY);

/** `now` comes from the server (AdminData.now) so server and browser render the same numbers. */
export function inRange(orders: Order[], now: number, days: number, offsetDays = 0) {
  const end = dayKey(now) - offsetDays;
  const start = end - days + 1;
  return orders.filter((o) => {
    const k = dayKey(new Date(o.createdAt).getTime());
    return k >= start && k <= end;
  });
}

export const counted = (orders: Order[]) => orders.filter((o) => o.status !== "cancelled");

export function summarize(orders: Order[]) {
  const valid = counted(orders);
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const items = valid.reduce((s, o) => s + o.items.reduce((n, i) => n + i.quantity, 0), 0);
  return { revenue, orders: valid.length, aov: valid.length ? Math.round(revenue / valid.length) : 0, items };
}

export function change(current: number, previous: number) {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}

export function dailyRevenue(orders: Order[], now: number, days: number) {
  const end = dayKey(now);
  const buckets = Array.from({ length: days }, (_, i) => {
    const key = end - days + 1 + i;
    return { date: new Date(key * DAY - PKT + 12 * 3600000).toISOString(), online: 0, pos: 0 };
  });
  for (const o of counted(orders)) {
    const idx = dayKey(new Date(o.createdAt).getTime()) - (end - days + 1);
    if (idx >= 0 && idx < days) buckets[idx][o.channel] += o.total;
  }
  return buckets;
}

export function byCategory(orders: Order[], products: Product[]) {
  const cat = new Map(products.map((p) => [p.id, p.category]));
  const totals = new Map<string, number>();
  for (const o of counted(orders)) {
    for (const i of o.items) {
      const c = cat.get(i.productId) ?? "other";
      totals.set(c, (totals.get(c) ?? 0) + i.price * i.quantity);
    }
  }
  return [...totals.entries()].map(([category, revenue]) => ({ category, revenue })).sort((a, b) => b.revenue - a.revenue);
}

export function topProducts(orders: Order[], count = 5) {
  const totals = new Map<string, { title: string; image: string; units: number; revenue: number }>();
  for (const o of counted(orders)) {
    for (const i of o.items) {
      const t = totals.get(i.productId) ?? { title: i.title, image: i.image, units: 0, revenue: 0 };
      t.units += i.quantity;
      t.revenue += i.price * i.quantity;
      totals.set(i.productId, t);
    }
  }
  return [...totals.entries()].map(([id, t]) => ({ id, ...t })).sort((a, b) => b.revenue - a.revenue).slice(0, count);
}
