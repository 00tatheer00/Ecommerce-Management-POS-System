import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/collection/search-results";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Search</h1>
      {/* The query lives in the URL, which is only known per request, so it streams in behind a fallback. */}
      <Suspense fallback={<div className="mt-8 h-14 max-w-2xl animate-pulse rounded-lg bg-neutral-100" />}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
