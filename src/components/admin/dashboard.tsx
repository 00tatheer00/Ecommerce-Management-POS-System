"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Banknote, Package, ShoppingCart, Users } from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "./admin-data";
import { byCategory, change, dailyRevenue, inRange, summarize, topProducts } from "@/lib/admin/metrics";
import { formatDateTime, formatPrice } from "@/lib/admin/format";
import { Card, CardHeader, ChannelBadge, PageHeader, Segmented, StatusBadge } from "./ui";
import { CategoryBars, ChannelSplit, RevenueChart } from "./charts";

type Range = "7" | "30";

export function Dashboard() {
  const orders = useAdmin((s) => s.orders);
  const customers = useAdmin((s) => s.customers);
  const asOf = useAdmin((s) => s.now);
  const products = useAdmin((s) => s.products);
  const lowStockThreshold = useAdmin((s) => s.settings.lowStockThreshold);
  const [range, setRange] = useState<Range>("30");
  const days = Number(range);

  const m = useMemo(() => {
    const current = inRange(orders, asOf, days);
    const previous = inRange(orders, asOf, days, days);
    const now = summarize(current);
    const before = summarize(previous);
    const split = summarize(current.filter((o) => o.channel === "online")).revenue;
    return {
      now,
      before,
      current,
      online: split,
      pos: now.revenue - split,
      daily: dailyRevenue(orders, asOf, days),
      categories: byCategory(current, products),
      top: topProducts(current),
      customers: new Set(current.map((o) => o.customerId).filter(Boolean)).size,
      customersBefore: new Set(previous.map((o) => o.customerId).filter(Boolean)).size,
    };
  }, [orders, products, days, asOf]);

  const lowStock = products.filter((p) => p.stock <= lowStockThreshold).sort((a, b) => a.stock - b.stock);
  const pending = orders.filter((o) => o.status === "pending");

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Here's how Voltix is doing, online and in-store."
        actions={<Segmented value={range} onChange={setRange} options={[{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }]} />}
      />

      {pending.length > 0 && (
        <Link href="/admin/orders?status=pending" className="mb-6 flex items-center gap-3 rounded-2xl bg-ink px-5 py-4 text-sm text-white">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-ink"><ShoppingCart className="h-4 w-4" /></span>
          <span><strong>{pending.length} new orders</strong> are waiting to be confirmed.</span>
          <span className="ml-auto flex items-center gap-1 font-semibold text-lime">Review <ArrowRight className="h-4 w-4" /></span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi label="Revenue" value={formatPrice(m.now.revenue)} delta={change(m.now.revenue, m.before.revenue)} Icon={Banknote} />
        <Kpi label="Orders" value={m.now.orders.toLocaleString("en-US")} delta={change(m.now.orders, m.before.orders)} Icon={ShoppingCart} />
        <Kpi label="Avg. order value" value={formatPrice(m.now.aov)} delta={change(m.now.aov, m.before.aov)} Icon={Package} />
        <Kpi label="Customers" value={String(m.customers)} delta={change(m.customers, m.customersBefore)} Icon={Users} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader title="Revenue" subtitle={`Daily, last ${days} days · cancelled orders excluded`} />
          <div className="p-5 md:p-6">
            <RevenueChart data={m.daily} />
          </div>
        </Card>
        <div className="grid grid-cols-1 gap-4">
          <Card>
            <CardHeader title="Sales by channel" subtitle={`Last ${days} days`} />
            <div className="p-5 md:p-6"><ChannelSplit online={m.online} pos={m.pos} /></div>
          </Card>
          <Card>
            <CardHeader title="Sales by category" />
            <div className="p-5 md:p-6"><CategoryBars data={m.categories} /></div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader title="Recent orders" action={<Link href="/admin/orders" className="text-sm font-semibold text-accent">View all</Link>} />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="text-left text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="px-6 py-2.5 font-semibold">Order</th>
                  <th className="px-3 py-2.5 font-semibold">Customer</th>
                  <th className="px-3 py-2.5 font-semibold">Channel</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-6 py-2.5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.slice(0, 7).map((o) => (
                  <tr key={o.id} className="hover:bg-surface/60">
                    <td className="px-6 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold hover:text-accent">{o.number}</Link>
                      <p className="text-xs text-muted">{formatDateTime(o.createdAt)}</p>
                    </td>
                    <td className="px-3 py-3">{customers.find((c) => c.id === o.customerId)?.name ?? o.customerName ?? <span className="text-muted">Walk-in</span>}</td>
                    <td className="px-3 py-3"><ChannelBadge channel={o.channel} /></td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-6 py-3 text-right font-semibold tabular-nums">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4">
          <Card>
            <CardHeader title="Top products" subtitle={`By revenue, last ${days} days`} />
            <ul className="space-y-3 p-5 md:p-6">
              {m.top.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-4 text-xs font-bold text-muted">{i + 1}</span>
                  <span className="relative h-10 w-10 shrink-0 rounded-lg bg-surface"><Image src={p.image} alt="" fill sizes="40px" className="object-contain p-1" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{p.title}</span>
                    <span className="block text-xs text-muted">{p.units} sold</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(p.revenue)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Low stock" subtitle={`${lowStock.length} products at or below ${lowStockThreshold}`} action={<Link href="/admin/inventory" className="text-sm font-semibold text-accent">Restock</Link>} />
            <ul className="space-y-2.5 p-5 md:p-6">
              {lowStock.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-3 text-sm">
                  <AlertTriangle className={clsx("h-4 w-4 shrink-0", p.stock === 0 ? "text-sale" : "text-amber-500")} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  <span className={clsx("font-semibold tabular-nums", p.stock === 0 && "text-sale")}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</span>
                </li>
              ))}
              {lowStock.length === 0 && <li className="text-sm text-muted">All products are well stocked.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function Kpi({ label, value, delta, Icon }: { label: string; value: string; delta: number; Icon: React.ComponentType<{ className?: string }> }) {
  const up = delta >= 0;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted sm:text-sm">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface"><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="mt-3 text-lg font-extrabold tracking-[-0.02em] tabular-nums sm:text-xl md:text-[26px]">{value}</p>
      <p className={clsx("mt-1.5 flex items-center gap-1 text-xs font-semibold", up ? "text-emerald-700" : "text-sale")}>
        {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
        {Math.abs(delta).toFixed(1)}% <span className="font-normal text-muted max-sm:hidden">vs previous period</span>
      </p>
    </Card>
  );
}
