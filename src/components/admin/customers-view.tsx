"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAdmin } from "./admin-data";
import { counted } from "@/lib/admin/metrics";
import { formatDate, formatPrice } from "@/lib/admin/format";
import { Card, PageHeader } from "./ui";

export function CustomersView() {
  const orders = useAdmin((s) => s.orders);
  const customers = useAdmin((s) => s.customers);
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const valid = counted(orders);
    return customers
      .map((c) => {
        const mine = valid.filter((o) => o.customerId === c.id);
        return { ...c, orders: mine.length, spent: mine.reduce((s, o) => s + o.total, 0), last: mine[0]?.createdAt };
      })
      .filter((c) => `${c.name} ${c.email} ${c.phone} ${c.city}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => b.spent - a.spent);
  }, [orders, customers, q]);

  return (
    <>
      <PageHeader title="Customers" subtitle={`${customers.length} registered customers`} />
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone or city" className="field h-10 pl-10 text-sm" aria-label="Search customers" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-surface/70 text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Customer</th>
                <th className="px-3 py-2.5 font-semibold">Phone</th>
                <th className="px-3 py-2.5 font-semibold">City</th>
                <th className="px-3 py-2.5 text-right font-semibold">Orders</th>
                <th className="px-3 py-2.5 font-semibold">Last order</th>
                <th className="px-5 py-2.5 text-right font-semibold">Total spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-surface text-sm font-bold">{c.name.split(" ").map((w) => w[0]).join("")}</span>
                      <span>
                        <span className="block font-semibold">{c.name}</span>
                        <span className="block text-xs text-muted">{c.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 tabular-nums text-muted">{c.phone}</td>
                  <td className="px-3 py-3">{c.city}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.orders}</td>
                  <td className="px-3 py-3 text-muted">{c.last ? formatDate(c.last) : "—"}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatPrice(c.spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
