"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, X } from "lucide-react";
import { useAdmin } from "./admin-data";
import { categories } from "@/lib/data";
import type { Product } from "@/lib/types";
import { Card, CardHeader } from "./ui";

const empty: Product = {
  id: "",
  slug: "",
  title: "",
  brand: "",
  category: "smartphones",
  price: 0,
  rating: 0,
  reviewCount: 0,
  stock: 0,
  sku: "",
  barcode: "",
  images: [],
  description: "",
  warranty: "1 year warranty",
  returnPolicy: "7 days return policy",
  weight: 0,
  dimensions: { width: 0, height: 0, depth: 0 },
  tags: [],
};

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ProductForm({ id }: { id?: string }) {
  const router = useRouter();
  const existing = useAdmin((s) => (id ? s.products.find((p) => p.id === id) : undefined));
  const save = useAdmin((s) => s.saveProduct);
  const [p, setP] = useState<Product>(existing ?? empty);
  const [imageUrl, setImageUrl] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  if (id && !existing) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-semibold">Product not found</p>
        <Link href="/admin/products" className="btn btn-dark mt-6">Back to products</Link>
      </div>
    );
  }

  const set = <K extends keyof Product>(key: K, value: Product[K]) => { setP((prev) => ({ ...prev, [key]: value })); setSaved(false); };
  const toggleTag = (tag: Product["tags"][number]) => set("tags", p.tags.includes(tag) ? p.tags.filter((t) => t !== tag) : [...p.tags, tag]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product: Product = {
      ...p,
      id: p.id || `p${Date.now()}`,
      slug: p.slug || slugify(p.title),
      compareAtPrice: p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : undefined,
    };
    setError(null);
    startSaving(async () => {
      const result = await save(product);
      if (result.error) return setError(result.error);
      if (!id) router.push("/admin/products");
      else setSaved(true);
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold tracking-[-0.03em] md:text-3xl">{id ? p.title || "Edit product" : "Add product"}</h1>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm font-semibold text-emerald-700">Saved ✓ Live on the store</span>}
          <Link href="/admin/products" className="btn btn-outline h-10 px-5 text-sm">Cancel</Link>
          <button type="submit" disabled={saving} className="btn btn-dark h-10 px-5 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save product"}</button>
        </div>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Details" />
            <div className="grid gap-4 p-5 md:p-6">
              <Field label="Title"><input required className="field" value={p.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. iPhone 15 Pro" /></Field>
              <Field label="Description">
                <textarea rows={5} className="field h-auto py-3" value={p.description} onChange={(e) => set("description", e.target.value)} placeholder="What makes this product great?" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Brand"><input required className="field" value={p.brand} onChange={(e) => set("brand", e.target.value)} /></Field>
                <Field label="Category">
                  <select className="field" value={p.category} onChange={(e) => set("category", e.target.value)}>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Images" subtitle="Paste an image path or URL. Direct uploads to Supabase Storage come next." />
            <div className="p-5 md:p-6">
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {p.images.map((src) => (
                  <li key={src} className="relative aspect-square rounded-xl bg-surface">
                    <Image src={src} alt="" fill sizes="120px" className="object-contain p-2" unoptimized={src.startsWith("http")} />
                    <button type="button" onClick={() => set("images", p.images.filter((i) => i !== src))} className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white shadow" aria-label="Remove image">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
                <li className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line text-muted"><ImagePlus className="h-6 w-6" /></li>
              </ul>
              <div className="mt-4 flex gap-2">
                <input className="field h-10 text-sm" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/products/iphone-13-pro/1.webp" aria-label="Image path" />
                <button type="button" className="btn btn-outline h-10 px-4 text-sm" onClick={() => { if (imageUrl.trim()) { set("images", [...p.images, imageUrl.trim()]); setImageUrl(""); } }}>Add</button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Pricing" subtitle="Whole rupees" />
            <div className="grid gap-4 p-5 sm:grid-cols-2 md:p-6">
              <Field label="Price (Rs.)"><input required type="number" min={0} className="field" value={p.price || ""} onChange={(e) => set("price", Number(e.target.value))} /></Field>
              <Field label="Compare-at price (Rs.)" hint="Shown crossed out when higher than price">
                <input type="number" min={0} className="field" value={p.compareAtPrice ?? ""} onChange={(e) => set("compareAtPrice", e.target.value ? Number(e.target.value) : undefined)} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Inventory" />
            <div className="grid gap-4 p-5 md:p-6">
              <Field label="Stock quantity"><input type="number" min={0} className="field" value={p.stock} onChange={(e) => set("stock", Number(e.target.value))} /></Field>
              <Field label="SKU"><input className="field font-mono text-sm" value={p.sku} onChange={(e) => set("sku", e.target.value)} /></Field>
              <Field label="Barcode" hint="Used by the POS scanner"><input className="field font-mono text-sm" value={p.barcode} onChange={(e) => set("barcode", e.target.value)} /></Field>
            </div>
          </Card>
          <Card>
            <CardHeader title="Labels" subtitle="Controls where it shows on the store" />
            <div className="space-y-3 p-5 md:p-6">
              {([["featured", "Featured"], ["bestseller", "Best seller"], ["new", "New arrival"]] as const).map(([tag, label]) => (
                <label key={tag} className="flex items-center justify-between text-sm">
                  {label}
                  <input type="checkbox" className="h-5 w-5 accent-ink" checked={p.tags.includes(tag)} onChange={() => toggleTag(tag)} />
                </label>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="Warranty & returns" />
            <div className="grid gap-4 p-5 md:p-6">
              <Field label="Warranty"><input className="field" value={p.warranty} onChange={(e) => set("warranty", e.target.value)} /></Field>
              <Field label="Return policy"><input className="field" value={p.returnPolicy} onChange={(e) => set("returnPolicy", e.target.value)} /></Field>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
