"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, ChevronRight, Heart, LayoutGrid, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import clsx from "clsx";
import { categories, countInCategory } from "@/lib/data";
import { useProducts } from "@/components/store-data";
import { formatPrice } from "@/lib/format";
import { useCart, selectCount, selectSubtotal } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/use-hydrated";
import { Logo } from "./logo";

const navLinks = [
  { href: "/collections/smartphones", label: "Smartphones" },
  { href: "/collections/laptops", label: "Laptops" },
  { href: "/collections/tablets", label: "Tablets" },
  { href: "/collections/audio", label: "Audio" },
  { href: "/collections/accessories", label: "Accessories" },
  { href: "/collections/new-arrivals", label: "New arrivals" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const openCart = useCart((s) => s.open);
  const wishCount = useWishlist((s) => s.ids.length);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center gap-4 md:h-20 lg:gap-10">
        <button type="button" className="-ml-2 icon-btn lg:hidden" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
          <Menu className="h-6 w-6" />
        </button>

        <Logo />

        <SearchBox className="hidden max-w-3xl flex-1 md:block" />

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <Link href="/account/login" className="hidden items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 hover:bg-surface lg:flex">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-surface"><User className="h-[18px] w-[18px]" /></span>
            <span className="text-left leading-tight">
              <span className="block text-[11px] text-muted">Welcome</span>
              <span className="block text-sm font-semibold">Sign in</span>
            </span>
          </Link>
          <Link href="/wishlist" className="icon-btn max-sm:hidden" aria-label={`Wishlist, ${hydrated ? wishCount : 0} items`}>
            <Heart className="h-[22px] w-[22px]" />
            {hydrated && wishCount > 0 && <span className="count-dot">{wishCount}</span>}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-1.5 hover:bg-surface lg:pr-4"
            aria-label={`Cart, ${hydrated ? count : 0} items`}
          >
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {hydrated && count > 0 && <span className="count-dot bg-lime text-ink">{count}</span>}
            </span>
            <span className="hidden text-left leading-tight lg:block">
              <span className="block text-[11px] text-muted">Your cart</span>
              <span className="block text-sm font-semibold tabular-nums">{formatPrice(hydrated ? subtotal : 0)}</span>
            </span>
          </button>
        </div>
      </div>

      <div className="container-page pb-3 md:hidden">
        <SearchBox />
      </div>

      {/* Desktop navigation row */}
      <div className="hidden border-t border-line lg:block" onMouseLeave={() => setMegaOpen(false)}>
        <div className="container-page flex h-[52px] items-center gap-8">
          <button
            type="button"
            onClick={() => setMegaOpen((v) => !v)}
            onMouseEnter={() => setMegaOpen(true)}
            aria-expanded={megaOpen}
            className={clsx(
              "flex h-10 items-center gap-2.5 rounded-full px-5 text-sm font-semibold transition",
              megaOpen ? "bg-accent text-white" : "bg-ink text-white",
            )}
          >
            <LayoutGrid className="h-4 w-4" /> All categories
          </button>
          <nav aria-label="Main">
            <ul className="flex items-center gap-7 text-sm font-medium">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="py-2 text-ink/80 transition hover:text-accent">{l.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/collections/sale" className="flex items-center gap-1.5 text-sale">
                  Sale <span className="badge bg-sale/10 px-2 py-0.5 text-[10px] text-sale">HOT</span>
                </Link>
              </li>
            </ul>
          </nav>
          <p className="ml-auto flex items-center gap-2 text-sm text-muted">
            <Banknote className="h-4 w-4 text-accent" /> Cash on Delivery nationwide
          </p>
        </div>
        {megaOpen && <MegaMenu onNavigate={() => setMegaOpen(false)} />}
      </div>

      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  );
}

function SearchBox({ className }: { className?: string }) {
  const router = useRouter();
  const products = useProducts();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const term = q.trim().toLowerCase();
  const suggestions = term
    ? products.filter((p) => `${p.title} ${p.brand}`.toLowerCase().includes(term)).slice(0, 5)
    : [];

  return (
    <form
      role="search"
      className={clsx("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        setFocused(false);
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
    >
      <Search className="pointer-events-none absolute left-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Search iPhone, AirPods, MacBook…"
        aria-label="Search products"
        className="h-12 w-full rounded-full border border-transparent bg-surface pl-12 pr-28 text-[15px] outline-none transition placeholder:text-neutral-400 focus:border-ink focus:bg-white"
      />
      <button type="submit" className="absolute right-1.5 top-1.5 h-9 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-accent">
        Search
      </button>
      {focused && suggestions.length > 0 && (
        <ul className="absolute inset-x-0 top-14 z-50 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,0.12)] animate-fade-in">
          {suggestions.map((p) => (
            <li key={p.id}>
              <Link href={`/products/${p.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface">
                <span className="relative h-12 w-12 shrink-0 rounded-lg bg-surface">
                  <Image src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1.5" />
                </span>
                <span className="flex-1 text-sm font-medium">{p.title}</span>
                <span className="text-sm font-semibold">{formatPrice(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const products = useProducts();
  return (
    <div className="absolute inset-x-0 top-full border-t border-line bg-white shadow-[0_30px_60px_rgba(0,0,0,0.10)] animate-fade-in">
      <div className="container-page grid grid-cols-[1fr_360px] gap-10 py-8">
        <ul className="grid grid-cols-3 gap-3">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                onClick={onNavigate}
                className="group flex items-center gap-4 rounded-2xl p-3 transition hover:bg-surface"
              >
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl" style={{ backgroundColor: c.tint }}>
                  <Image src={c.image} alt="" fill sizes="64px" className="object-contain p-2 transition group-hover:scale-110" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{c.title}</span>
                  <span className="block text-xs text-muted">{countInCategory(products, c.slug)} products</span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted transition group-hover:translate-x-1 group-hover:text-ink" />
              </Link>
            </li>
          ))}
          <li>
            <Link href="/collections/all" onClick={onNavigate} className="flex h-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line p-3 text-sm font-semibold hover:border-ink">
              View all products <ArrowRight className="h-4 w-4" />
            </Link>
          </li>
        </ul>
        <Link
          href="/collections/sale"
          onClick={onNavigate}
          className="group relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-3xl bg-ink p-6 text-white"
        >
          <Image src="/products/apple-airpods-max-silver/1.webp" alt="" width={220} height={220} className="absolute -right-6 -top-4 transition duration-500 group-hover:scale-105" />
          <span className="eyebrow relative text-lime">Limited time</span>
          <span className="relative mt-2 text-2xl font-bold leading-tight">Up to 20% off<br />top audio</span>
          <span className="relative mt-3 flex items-center gap-1.5 text-sm font-semibold">Shop the sale <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </div>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white animate-slide-in-left">
        <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
          <Logo />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4" aria-label="Mobile">
          <p className="eyebrow px-2 pb-3 text-muted">Categories</p>
          <ul className="space-y-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} onClick={onClose} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-surface">
                  <span className="relative h-12 w-12 shrink-0 rounded-xl" style={{ backgroundColor: c.tint }}>
                    <Image src={c.image} alt="" fill sizes="48px" className="object-contain p-1.5" />
                  </span>
                  <span className="flex-1 font-semibold">{c.title}</span>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-1 border-t border-line pt-6 text-[15px] font-medium">
            {[
              { href: "/collections/new-arrivals", label: "New arrivals" },
              { href: "/collections/best-sellers", label: "Best sellers" },
              { href: "/collections/sale", label: "Sale" },
              { href: "/wishlist", label: "Wishlist" },
              { href: "/pages/about", label: "About us" },
              { href: "/pages/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={onClose} className={clsx("block rounded-xl px-2 py-2.5 hover:bg-surface", l.label === "Sale" && "text-sale")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-line p-4">
          <Link href="/account/login" onClick={onClose} className="btn btn-dark w-full">
            <User className="h-4 w-4" /> Sign in / Register
          </Link>
        </div>
      </div>
    </div>
  );
}
