"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { categories, searchProducts } from "@/lib/data";
import { useProducts } from "@/components/store-data";
import { ProductGrid } from "@/components/product/product-grid";

export function SearchResults() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const products = useProducts();
  const results = searchProducts(products, query);

  return (
    <>
      <form
        role="search"
        className="relative mt-8 max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          router.replace(`/search?q=${encodeURIComponent(query)}`);
        }}
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for products"
          aria-label="Search for products"
          className="field h-14 pl-12 text-base"
          autoFocus
        />
      </form>

      <div className="mt-10">
        {query.trim() === "" ? (
          <div>
            <p className="mb-4 text-sm text-muted">Popular categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link key={c.slug} href={`/collections/${c.slug}`} className="rounded-full border border-line px-4 py-2 text-sm hover:border-ink">
                  {c.title}
                </Link>
              ))}
            </div>
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="mb-6 text-sm text-muted">
              {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
            </p>
            <ProductGrid products={results} />
          </>
        ) : (
          <div className="rounded-2xl bg-surface py-20 text-center">
            <p className="text-lg font-medium">No results for &ldquo;{query}&rdquo;</p>
            <p className="mt-2 text-sm text-muted">Check the spelling or try a more general term.</p>
          </div>
        )}
      </div>
    </>
  );
}
