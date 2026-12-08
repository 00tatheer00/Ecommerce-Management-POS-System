"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "./admin-data";
import { formatDateTime, formatPrice } from "@/lib/admin/format";
import type { Order, OrderStatus } from "@/lib/admin/types";
import { Card, ChannelBadge, PageHeader, StatusBadge } from "./ui";

const tabs: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "completed", label: "Completed (POS)" },
  { value: "cancelled", label: "Cancelled" },
];
const PAGE = 15;

export function OrdersList() {
  const params = useSearchParams();
  const orders = useAdmin((s) => s.orders);
  const customers = useAdmin((s) => s.customers);
  const initial = (params.get("status") as OrderStatus | null) ?? "all";
  const [status, setStatus] = useState<OrderStatus | "all">(tabs.some((t) => t.value === initial) ? initial : "all");
  const [channel, setChannel] = useState<"all" | "online" | "pos">("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const name = (o: Order) => customers.find((c) => c.id === o.customerId)?.name ?? o.customerName ?? "Walk-in customer";

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const nameOf = (o: Order) => `${customers.find((c) => c.id === o.customerId)?.name ?? o.customerName ?? "Walk-in"} ${o.customerPhone ?? ""}`;
    return orders.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (channel === "all" || o.channel === channel) &&
        (!term || o.number.toLowerCase().includes(term) || nameOf(o).toLowerCase().includes(term)),
    );
  }, [orders, customers, status, channel, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);
  const rows = filtered.slice(current * PAGE, current * PAGE + PAGE);
  const countFor = (s: OrderStatus | "all") => (s === "all" ? orders.length : orders.filter((o) => o.status === s).length);

  return (
    <>
      <PageHeader title="Orders" subtitle={`${orders.length} orders from the online store and POS`} />
      <Card>
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-4 pt-3">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setStatus(t.value); setPage(0); }}
              className={clsx(
                "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 pt-1 text-sm font-semibold transition",
                status === t.value ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.label}
              <span className="rounded-full bg-surface px-1.5 text-[11px]">{countFor(t.value)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search order number or customer" className="field h-10 pl-10 text-sm" aria-label="Search orders" />
          </div>
          <select value={channel} onChange={(e) => { setChannel(e.target.value as typeof channel); setPage(0); }} className="field h-10 w-full text-sm sm:w-44" aria-label="Channel">
            <option value="all">All channels</option>
            <option value="online">Online</option>
            <option value="pos">POS</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface/70 text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Order</th>
                <th className="px-3 py-2.5 font-semibold">Date</th>
                <th className="px-3 py-2.5 font-semibold">Customer</th>
                <th className="px-3 py-2.5 font-semibold">Channel</th>
                <th className="px-3 py-2.5 font-semibold">Payment</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Items</th>
                <th className="px-5 py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((o) => (
                <tr key={o.id} className="group cursor-pointer hover:bg-surface/60">
                  <td className="px-5 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold group-hover:text-accent">{o.number}</Link></td>
                  <td className="px-3 py-3 text-muted">{formatDateTime(o.createdAt)}</td>
                  <td className="px-3 py-3">{name(o)}</td>
                  <td className="px-3 py-3"><ChannelBadge channel={o.channel} /></td>
                  <td className="px-3 py-3 uppercase text-xs font-semibold text-muted">{o.payment}</td>
                  <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-3 py-3 text-right tabular-nums">{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatPrice(o.total)}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-16 text-center text-muted">No orders match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted">
          <span>
            {filtered.length === 0 ? 0 : current * PAGE + 1}–{Math.min((current + 1) * PAGE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex gap-1">
            <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className="icon-btn h-9 w-9 disabled:opacity-30" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="icon-btn h-9 w-9 disabled:opacity-30" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </Card>
    </>
  );
}
