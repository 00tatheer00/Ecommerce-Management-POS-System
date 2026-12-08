"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { formatPrice } from "@/lib/format";

const slides = [
  {
    eyebrow: "Pro camera. Pro display.",
    title: ["iPhone 13 Pro", "Oh. So. Pro."],
    text: "Sierra Blue, ProMotion display and the most advanced dual-camera system yet.",
    price: 307999,
    href: "/products/iphone-13-pro",
    image: "/products/iphone-13-pro/3.webp",
    bg: "radial-gradient(120% 120% at 85% 20%, #3e6fff 0%, #12204f 45%, #070b1c 100%)",
    accent: "#9db7ff",
  },
  {
    eyebrow: "Laptop week",
    title: ["MacBook Pro 14\"", "Power to go."],
    text: "Breakthrough performance and all-day battery in a 14-inch Liquid Retina XDR display.",
    price: 559999,
    href: "/products/apple-macbook-pro-14-inch-space-grey",
    image: "/products/apple-macbook-pro-14-inch-space-grey/1.webp",
    bg: "radial-gradient(120% 120% at 85% 20%, #8a4dff 0%, #2b1258 45%, #0d0718 100%)",
    accent: "#cfb6ff",
  },
  {
    eyebrow: "Sound, uncompromised",
    title: ["AirPods Max", "Pure. Silence."],
    text: "High-fidelity audio with Active Noise Cancellation and spatial audio. Save 14% this week.",
    price: 153999,
    href: "/products/apple-airpods-max-silver",
    image: "/products/apple-airpods-max-silver/1.webp",
    bg: "radial-gradient(120% 120% at 85% 20%, #2fb38a 0%, #0f3b31 45%, #06110e 100%)",
    accent: "#a6f0d6",
  },
];

const DURATION = 6000;

export function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), DURATION);
    return () => clearTimeout(id);
  }, [active]);

  return (
    <section className="container-page pt-4 md:pt-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* Slideshow */}
        <div className="relative isolate h-[560px] overflow-hidden rounded-[28px] text-white md:h-[600px]">
          {slides.map((s, i) => (
            <div
              key={s.href}
              aria-hidden={i !== active}
              className={clsx(
                "absolute inset-0 transition-opacity duration-700",
                i === active ? "z-10 opacity-100" : "pointer-events-none opacity-0",
              )}
              style={{ background: s.bg }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(70%_70%_at_70%_40%,black,transparent)]" />
              <div className="relative grid h-full grid-rows-[auto_1fr] md:grid-cols-[1.05fr_1fr] md:grid-rows-1">
                <div className={clsx("flex flex-col justify-center px-7 pt-10 md:px-14 md:pt-0", i === active && "animate-fade-up")}>
                  <p className="eyebrow" style={{ color: s.accent }}>{s.eyebrow}</p>
                  <h1 className="mt-4 text-[40px] font-extrabold leading-[0.98] tracking-[-0.045em] md:text-[52px] xl:text-[62px]">
                    {s.title[0]}
                    <br />
                    <span className="text-white/45">{s.title[1]}</span>
                  </h1>
                  <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70 md:text-base">{s.text}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <Link href={s.href} className="btn btn-lime" tabIndex={i === active ? 0 : -1}>
                      Shop now <ArrowRight className="h-4 w-4" />
                    </Link>
                    <p className="text-sm text-white/60">
                      From <span className="block text-lg font-bold text-white">{formatPrice(s.price)}</span>
                    </p>
                  </div>
                </div>
                <div className="relative min-h-0">
                  <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl" style={{ background: s.accent }} />
                  <Image
                    src={s.image}
                    alt={s.title[0]}
                    fill
                    priority={i === 0}
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className={clsx("object-contain p-6 drop-shadow-[0_40px_50px_rgba(0,0,0,0.5)] md:p-12", i === active && "animate-float")}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Controls */}
          <div className="absolute bottom-6 left-7 z-20 flex gap-2 md:left-14">
            {slides.map((s, i) => (
              <button
                key={s.href}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === active}
                className="relative h-1.5 w-10 overflow-hidden rounded-full bg-white/25"
              >
                <span
                  key={i === active ? `on-${active}` : "off"}
                  className="absolute inset-y-0 left-0 rounded-full bg-white"
                  style={i === active ? { animation: `progress ${DURATION}ms linear forwards` } : { width: 0 }}
                />
              </button>
            ))}
          </div>
          <style>{`@keyframes progress { from { width: 0 } to { width: 100% } }`}</style>
        </div>

        {/* Side promos */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <PromoCard
            href="/products/apple-watch-series-4-gold"
            eyebrow="Smartwatch"
            title="Apple Watch Series 4"
            note="Save 12%"
            image="/products/apple-watch-series-4-gold/1.webp"
            className="bg-[#f6e9e4]"
          />
          <PromoCard
            href="/products/samsung-galaxy-tab-s8-plus-grey"
            eyebrow="New arrival"
            title="Galaxy Tab S8+"
            note="With S Pen"
            image="/products/samsung-galaxy-tab-s8-plus-grey/1.webp"
            className="bg-[#e4ebf7]"
          />
        </div>
      </div>
    </section>
  );
}

function PromoCard({ href, eyebrow, title, note, image, className }: { href: string; eyebrow: string; title: string; note: string; image: string; className?: string }) {
  return (
    <Link href={href} className={clsx("group relative flex min-h-[240px] flex-col overflow-hidden rounded-[28px] p-7", className)}>
      <p className="eyebrow text-ink/50">{eyebrow}</p>
      <p className="mt-2 max-w-[60%] text-2xl font-extrabold leading-tight tracking-[-0.03em]">{title}</p>
      <p className="mt-2 text-sm font-semibold text-accent">{note}</p>
      <span className="mt-auto grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition group-hover:bg-accent">
        <ArrowUpRight className="h-5 w-5 transition group-hover:rotate-45" />
      </span>
      <Image
        src={image}
        alt=""
        width={240}
        height={240}
        className="absolute -bottom-4 -right-6 h-[78%] w-auto object-contain transition duration-500 group-hover:-rotate-3 group-hover:scale-105"
      />
    </Link>
  );
}
