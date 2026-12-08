"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";

const messages = [
  `Free delivery on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
  "Cash on Delivery available nationwide",
  "100% genuine products with official warranty",
  "Easy 7-day returns",
];

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-ink text-white">
      <div className="container-page flex h-9 items-center justify-center text-[12.5px] md:justify-between">
        <p className="hidden items-center gap-2 text-white/70 md:flex">
          <Phone className="h-3.5 w-3.5" /> 0300 0000000 · Mon–Sat, 11am–9pm
        </p>
        <p key={index} className="animate-fade-in font-medium" aria-live="polite">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-lime align-middle" />
          {messages[index]}
        </p>
        <nav className="hidden gap-5 text-white/70 md:flex">
          <Link href="/pages/contact#shipping" className="hover:text-white">Track order</Link>
          <Link href="/pages/contact" className="hover:text-white">Help</Link>
        </nav>
      </div>
    </div>
  );
}
