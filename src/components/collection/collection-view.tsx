"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ProductGrid } from "@/components/product/product-grid";

const sorts = {
  featured: "Featured",
  "best-selling": "Best selling",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  rating: "Top rated",
} as const;
type SortKey = keyof typeof sorts;

const priceBands = [
  { id: "u10", label: `Under ${formatPrice(10000)}`, test: (p: number) => p < 10000 },
  { id: "10-50", label: `${formatPrice(10000)} – ${formatPrice(50000)}`, test: (p: number) => p >= 10000 && p < 50000 },
  { id: "50-150", label: `${formatPrice(50000)} – ${formatPrice(150000)}`, test: (p: number) => p >= 50000 && p < 150000 },
  { id: "o150", label: `Over ${formatPrice(150000)}`, test: (p: number) => p >= 150000 },
];

export function CollectionView({ products }: { products: Product[] }) {
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStock, setInStock] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);
  const [bands, setBands] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allBrands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);

  const visible = useMemo(() => {
    const list = products.filter(
      (p) =>
        (!inStock || p.stock > 0) &&
        (brands.length === 0 || brands.includes(p.brand)) &&
        (bands.length === 0 || priceBands.some((b) => bands.includes(b.id) && b.test(p.price))),
    );
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "best-selling") sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    return sorted;
  }, [products, inStock, brands, bands, sort]);

  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const activeCount = brands.length + bands.length + (inStock ? 1 : 0);
  const clearAll = () => {
    setBrands([]);
    setBands([]);
    setInStock(false);
  };

  const filters = (
    <div className="space-y-8">
      <FilterGroup title="Availability">
        <Check label="In stock only" checked={inStock} onChange={() => setInStock((v) => !v)} />
      </FilterGroup>
      <FilterGroup title="Price">
        {priceBands.map((b) => (
          <Check key={b.id} label={b.label} checked={bands.includes(b.id)} onChange={() => toggle(bands, setBands, b.id)} />
        ))}
      </FilterGroup>
      {allBrands.length > 1 && (
        <FilterGroup title="Brand">
          {allBrands.map((b) => (
            <Check
              key={b}
              label={b}
              count={products.filter((p) => p.brand === b).length}
              checked={brands.includes(b)}
              onChange={() => toggle(brands, setBrands, b)}
            />
          ))}
        </FilterGroup>
      )}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-44 rounded-3xl border border-line p-6">{filters}</div>
      </aside>

      <div>
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
          <button type="button" className="flex items-center gap-2 text-sm font-medium lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="h-4 w-4" /> Filter {activeCount > 0 && `(${activeCount})`}
          </button>
          <p className="text-sm text-muted max-lg:hidden">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted max-sm:hidden">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="h-10 rounded-full border border-line bg-white px-4 text-sm font-medium outline-none focus:border-ink"
            >
              {Object.entries(sorts).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
        </div>

        {activeCount > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {inStock && <Chip label="In stock" onRemove={() => setInStock(false)} />}
            {bands.map((id) => (
              <Chip key={id} label={priceBands.find((b) => b.id === id)!.label} onRemove={() => toggle(bands, setBands, id)} />
            ))}
            {brands.map((b) => (
              <Chip key={b} label={b} onRemove={() => toggle(brands, setBrands, b)} />
            ))}
            <button type="button" onClick={clearAll} className="ml-1 text-sm underline underline-offset-4">
              Clear all
            </button>
          </div>
        )}

        {visible.length > 0 ? (
          <ProductGrid products={visible} columns={3} />
        ) : (
          <div className="rounded-2xl bg-surface py-20 text-center">
            <p className="text-lg font-medium">No products match these filters</p>
            <button type="button" onClick={clearAll} className="btn btn-outline mt-5">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white animate-slide-in-left">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="font-semibold">Filter</p>
              <button type="button" className="icon-btn" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filters}</div>
            <div className="grid grid-cols-2 gap-3 border-t border-line p-5">
              <button type="button" className="btn btn-outline" onClick={clearAll}>Clear</button>
              <button type="button" className="btn btn-dark" onClick={() => setFiltersOpen(false)}>
                Show {visible.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3.5 text-sm font-bold">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count?: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700 hover:text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-[18px] w-[18px] rounded accent-ink" />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </label>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className={clsx("flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs hover:border-ink")}
    >
      {label} <X className="h-3 w-3" />
    </button>
  );
}
