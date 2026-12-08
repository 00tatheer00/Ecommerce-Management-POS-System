"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "@/store/admin";
import { categories } from "@/lib/data";
import { formatPrice } from "@/lib/admin/format";
import { Card, PageHeader } from "./ui";

export function ProductsList() {
  const products = useAdmin((s) => s.products);
  const remove = useAdmin((s) => s.deleteProduct);
  const low = useAdmin((s) => s.settings.lowStockThreshold);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [stock, setStock] = useState<"all" | "low" | "out">("all");

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (stock === "all" || (stock === "out" ? p.stock === 0 : p.stock <= low)) &&
        (!term || `${p.title} ${p.brand} ${p.sku}`.toLowerCase().includes(term)),
    );
  }, [products, q, cat, stock, low]);

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products in your catalog`}
        actions={<Link href="/admin/products/new" className="btn btn-dark h-10 px-5 text-sm"><Plus className="h-4 w-4" /> Add product</Link>}
      />
      <Card>
        <div className="flex flex-col gap-3 p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, brand or SKU" className="field h-10 pl-10 text-sm" aria-label="Search products" />
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="field h-10 text-sm md:w-52" aria-label="Category">
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
          <select value={stock} onChange={(e) => setStock(e.target.value as typeof stock)} className="field h-10 text-sm md:w-44" aria-label="Stock">
            <option value="all">Any stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-surface/70 text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Product</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">SKU</th>
                <th className="px-3 py-2.5 text-right font-semibold">Price</th>
                <th className="px-3 py-2.5 text-right font-semibold">Stock</th>
                <th className="px-5 py-2.5 text-right font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <span className="relative h-12 w-12 shrink-0 rounded-xl bg-surface">
                        {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1.5" />}
                      </span>
                      <span>
                        <span className="block font-semibold hover:text-accent">{p.title}</span>
                        <span className="block text-xs text-muted">{p.brand}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-muted">{categories.find((c) => c.slug === p.category)?.title}</td>
                  <td className="px-3 py-3 font-mono text-xs text-muted">{p.sku}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    <span className="font-semibold">{formatPrice(p.price)}</span>
                    {p.compareAtPrice && <s className="block text-xs text-muted">{formatPrice(p.compareAtPrice)}</s>}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className={clsx("rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums", p.stock === 0 ? "bg-red-50 text-red-700" : p.stock <= low ? "bg-amber-50 text-amber-800" : "bg-surface")}>
                      {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/products/${p.id}`} className="icon-btn h-9 w-9" aria-label={`Edit ${p.title}`}><Pencil className="h-4 w-4" /></Link>
                      <button
                        type="button"
                        className="icon-btn h-9 w-9 hover:bg-red-50 hover:text-sale"
                        aria-label={`Delete ${p.title}`}
                        onClick={() => confirm(`Delete "${p.title}"? This can't be undone.`) && remove(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="px-5 py-16 text-center text-muted">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
