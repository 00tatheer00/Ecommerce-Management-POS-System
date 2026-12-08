"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";

const messages = [
  `Free delivery on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
  "Cash on Delivery available nationwide",
  "1-year official warranty on every gadget",
  "7-day easy returns, no questions asked",
];

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4500);
    return () => clearInterval(id);
  }, []);

  const go = (step: number) => setIndex((i) => (i + step + messages.length) % messages.length);

  return (
    <div className="bg-ink text-white">
      <div className="container-page flex h-10 items-center justify-between text-[13px]">
        <button type="button" onClick={() => go(-1)} aria-label="Previous announcement" className="p-1 opacity-70 hover:opacity-100">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p key={index} className="animate-fade-in tracking-wide" aria-live="polite">
          {messages[index]}
        </p>
        <button type="button" onClick={() => go(1)} aria-label="Next announcement" className="p-1 opacity-70 hover:opacity-100">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
