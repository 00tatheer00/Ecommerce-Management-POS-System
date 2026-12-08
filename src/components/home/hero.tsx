import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductArt } from "@/components/product/product-art";
import { formatPrice } from "@/lib/format";

export function Hero() {
  return (
    <section className="container-page pt-4 md:pt-6">
      <div
        className="relative overflow-hidden rounded-3xl bg-ink text-white"
        style={{
          backgroundImage:
            "radial-gradient(circle at 78% 30%, rgba(47,91,255,0.55), transparent 45%), radial-gradient(circle at 20% 110%, rgba(120,80,255,0.35), transparent 50%)",
        }}
      >
        <div className="grid items-center gap-8 px-7 py-14 md:grid-cols-2 md:px-14 md:py-20 lg:py-24">
          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/70">New season · Audio</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              Silence the noise.
              <br />
              <span className="text-[#9db2ff]">Hear everything.</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-white/70 md:text-lg">
              Aura Max ANC headphones with 40-hour battery. Now {formatPrice(34999)}, save 19% this week.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products/aura-max-anc-headphones" className="btn bg-white text-ink hover:bg-neutral-200">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/collections/all" className="btn border border-white/30 text-white hover:bg-white/10">
                Browse all gadgets
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[460px]">
            <div className="absolute inset-[8%] rounded-full bg-white/5 ring-1 ring-white/10" />
            <div className="absolute inset-[20%] rounded-full bg-white/5 ring-1 ring-white/10" />
            <ProductArt
              icon="headphones"
              color="#e8ecff"
              size="lg"
              className="absolute inset-0 !bg-transparent ![background-image:none]"
            />
            <div className="absolute bottom-[8%] left-0 rounded-2xl bg-white/10 px-4 py-3 text-sm backdrop-blur ring-1 ring-white/15">
              <p className="font-semibold">40 hrs</p>
              <p className="text-white/70">battery life</p>
            </div>
            <div className="absolute right-0 top-[12%] rounded-2xl bg-white/10 px-4 py-3 text-sm backdrop-blur ring-1 ring-white/15">
              <p className="font-semibold">★ 4.9</p>
              <p className="text-white/70">524 reviews</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
