import Link from "next/link";
import { Check } from "lucide-react";
import { ProductArt } from "@/components/product/product-art";

export function FeatureBanner() {
  return (
    <section className="container-page mt-24">
      <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-[#eef2ff] md:grid-cols-2">
        <ProductArt icon="watch" color="#2f5bff" size="lg" className="aspect-square md:aspect-auto md:h-full md:min-h-[480px]" />
        <div className="px-7 pb-12 md:px-4 md:py-14 md:pr-14">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">Just landed</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">Pulse Watch S3</h2>
          <p className="mt-4 max-w-md text-neutral-600 md:text-lg">
            Your health, your workouts and your notifications on a stunning always-on AMOLED display, with 10 days of battery.
          </p>
          <ul className="mt-6 space-y-2.5">
            {["Built-in GPS for phone-free runs", "Heart rate, SpO2 and sleep tracking", "5ATM water resistance"].map((t) => (
              <li key={t} className="flex items-center gap-3 text-[15px]">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-white">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <Link href="/products/pulse-watch-s3" className="btn btn-dark mt-8">
            Shop Pulse Watch S3
          </Link>
        </div>
      </div>
    </section>
  );
}
