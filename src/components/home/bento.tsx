import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Bento() {
  return (
    <section className="container-page mt-24 md:mt-32">
      <div className="grid gap-4 md:grid-cols-4 md:grid-rows-[300px_300px]">
        <Link href="/collections/laptops" className="group relative overflow-hidden rounded-[28px] bg-ink p-8 text-white md:col-span-2 md:row-span-2 md:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_70%_80%,rgba(43,89,255,0.45),transparent)]" />
          <p className="eyebrow relative text-lime">Laptop week</p>
          <h3 className="relative mt-3 max-w-sm text-3xl font-extrabold leading-tight tracking-[-0.035em] md:text-5xl">
            Up to 11% off creator laptops
          </h3>
          <p className="relative mt-3 max-w-xs text-white/60">MacBook, Zenbook, XPS and more. Free delivery on all laptops.</p>
          <span className="btn btn-lime relative mt-7">Shop laptops</span>
          <Image
            src="/products/asus-zenbook-pro-dual-screen-laptop/1.webp"
            alt=""
            width={560}
            height={560}
            className="relative -mb-16 ml-auto mt-4 w-[85%] max-w-[480px] transition duration-700 group-hover:-translate-y-2 group-hover:scale-105 md:absolute md:-bottom-6 md:-right-8 md:mb-0 md:mt-0 md:w-[75%]"
          />
        </Link>

        <Tile href="/collections/audio" title="Audio & speakers" note="From Rs. 13,999" image="/products/apple-homepod-mini-cosmic-grey/1.webp" className="bg-[#e9f3ee] md:col-span-2" />
        <Tile href="/collections/tablets" title="Tablets" note="iPad & Galaxy Tab" image="/products/ipad-mini-2021-starlight/2.webp" className="bg-[#fbefe4]" />
        <Tile href="/collections/accessories" title="Power up" note="Chargers & packs" image="/products/apple-magsafe-battery-pack/1.webp" className="bg-[#eceaf6]" />
      </div>
    </section>
  );
}

function Tile({ href, title, note, image, className }: { href: string; title: string; note: string; image: string; className: string }) {
  return (
    <Link href={href} className={`group relative flex min-h-[240px] flex-col overflow-hidden rounded-[28px] p-7 ${className}`}>
      <h3 className="max-w-[55%] text-2xl font-extrabold leading-tight tracking-[-0.03em]">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{note}</p>
      <span className="mt-auto grid h-11 w-11 place-items-center rounded-full bg-white transition group-hover:bg-ink group-hover:text-white">
        <ArrowUpRight className="h-5 w-5" />
      </span>
      <Image
        src={image}
        alt=""
        width={260}
        height={260}
        className="absolute -bottom-3 -right-3 h-[72%] w-auto object-contain transition duration-500 group-hover:-rotate-6 group-hover:scale-110"
      />
    </Link>
  );
}
