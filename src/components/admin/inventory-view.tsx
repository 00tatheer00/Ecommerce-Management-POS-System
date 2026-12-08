"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus, Search } from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "@/store/admin";
import { Card, PageHeader } from "./ui";

export function InventoryView() {
  const products = useAdmin((s) => s.products);
  const adjust = useAdmin((s) => s.adjustStock);
  const low = useAdmin((s) => s.settings.lowStockThreshold);
  const [q, setQ] = useState("");
  const [amount, setAmount] = useState<Record<string, number>>({});

  const rows = products
    .filter((p) => `${p.title} ${p.sku} ${p.barcode}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => a.stock - b.stock);
  const units = products.reduce((n, p) => n + p.stock, 0);
  const value = products.reduce((n, p) => n + p.stock * p.price, 0);

  return (
    <>
      <PageHeader title="Inventory" subtitle="One stock count shared by the online store and the POS." />
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Units in stock", units.toLocaleString("en-US")],
          ["Stock value", `Rs. ${(value / 1e5).toFixed(1)}L`],
          ["Low stock", String(products.filter((p) => p.stock > 0 && p.stock <= low).length)],
          ["Out of stock", String(products.filter((p) => p.stock === 0).length)],
        ].map(([label, v]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-2xl font-extrabold tabular-nums">{v}</p>
          </Card>
        ))}
      </div>
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, SKU or barcode" className="field h-10 pl-10 text-sm" aria-label="Search inventory" />
          </div>
        </div>
        <ul className="divide-y divide-line border-t border-line">
          {rows.map((p) => {
            const step = amount[p.id] ?? 1;
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
                <span className="relative h-11 w-11 shrink-0 rounded-xl bg-surface">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="44px" className="object-contain p-1" />}</span>
                <span className="min-w-[180px] flex-1">
                  <span className="block text-sm font-semibold">{p.title}</span>
                  <span className="block font-mono text-xs text-muted">{p.sku}</span>
                </span>
                <span className={clsx("w-28 text-sm font-bold tabular-nums", p.stock === 0 ? "text-sale" : p.stock <= low ? "text-amber-700" : "")}>
                  {p.stock} units
                </span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => adjust(p.id, -step)} className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink" aria-label={`Remove ${step} from ${p.title}`}><Minus className="h-4 w-4" /></button>
                  <input
                    type="number"
                    min={1}
                    value={step}
                    onChange={(e) => setAmount((a) => ({ ...a, [p.id]: Math.max(1, Number(e.target.value)) }))}
                    className="h-9 w-16 rounded-full border border-line text-center text-sm tabular-nums outline-none focus:border-ink"
                    aria-label={`Adjust amount for ${p.title}`}
                  />
                  <button type="button" onClick={() => adjust(p.id, step)} className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white hover:bg-accent" aria-label={`Add ${step} to ${p.title}`}><Plus className="h-4 w-4" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
