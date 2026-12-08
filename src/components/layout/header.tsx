"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import clsx from "clsx";
import { categories } from "@/lib/data";
import { useCart, selectCount } from "@/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { iconMap } from "@/components/product/product-art";
import { Logo } from "./logo";

const links = [
  { href: "/collections/new-arrivals", label: "New Arrivals" },
  { href: "/collections/best-sellers", label: "Best Sellers" },
  { href: "/collections/sale", label: "Sale", accent: true },
  { href: "/pages/about", label: "About" },
  { href: "/pages/contact", label: "Contact" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const count = useCart(selectCount);
  const openCart = useCart((s) => s.open);
  const hydrated = useHydrated();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <header
      className={clsx(
        "sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow",
        scrolled ? "border-neutral-200 shadow-[0_4px_20px_rgba(0,0,0,0.05)]" : "border-transparent",
      )}
    >
      <div className="container-page grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20 lg:grid-cols-[auto_1fr_auto] lg:gap-10">
        {/* Mobile: menu button */}
        <button
          type="button"
          className="-ml-2 p-2 lg:hidden"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="justify-self-center lg:justify-self-start">
          <Logo />
        </div>

        {/* Desktop nav */}
        <nav className="hidden h-full lg:block" aria-label="Main">
          <ul className="flex h-full items-center gap-7 text-[15px]">
            <li
              className="flex h-full items-center"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                className="nav-link flex items-center gap-1"
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((v) => !v)}
              >
                Shop <ChevronDown className={clsx("h-4 w-4 transition-transform", megaOpen && "rotate-180")} />
              </button>
              {megaOpen && <MegaMenu onNavigate={() => setMegaOpen(false)} />}
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={clsx("nav-link", l.accent && "text-sale")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-self-end gap-1">
          <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </button>
          <Link href="/account/login" className="icon-btn max-sm:hidden" aria-label="Account">
            <User className="h-5 w-5" />
          </Link>
          <button type="button" className="icon-btn relative" aria-label={`Cart, ${hydrated ? count : 0} items`} onClick={openCart}>
            <ShoppingBag className="h-5 w-5" />
            {hydrated && count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  );
}

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="absolute inset-x-0 top-full">
      <div className="border-t border-neutral-200 bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] animate-fade-in">
        <div className="container-page grid grid-cols-[1fr_320px] gap-10 py-10">
          <ul className="grid grid-cols-4 gap-4">
            {categories.map((c) => {
              const Icon = iconMap[c.icon];
              return (
                <li key={c.slug}>
                  <Link
                    href={`/collections/${c.slug}`}
                    onClick={onNavigate}
                    className="group flex items-center gap-3 rounded-xl p-3 hover:bg-neutral-50"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: c.tint }}>
                      <Icon className="h-6 w-6 text-ink" strokeWidth={1.5} />
                    </span>
                    <span>
                      <span className="block font-medium group-hover:underline underline-offset-4">{c.title}</span>
                      <span className="block text-xs text-neutral-500">{c.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/collections/sale"
            onClick={onNavigate}
            className="flex flex-col justify-end rounded-2xl bg-ink p-6 text-white"
            style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(70,110,255,0.55), transparent 60%)" }}
          >
            <span className="text-xs uppercase tracking-[0.2em] text-white/70">Limited time</span>
            <span className="mt-2 text-2xl font-semibold">Up to 20% off audio & wearables</span>
            <span className="mt-4 text-sm underline underline-offset-4">Shop the sale</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-x-0 top-0 z-50 h-full bg-white animate-fade-in">
      <form
        className="container-page flex h-full items-center gap-3"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new FormData(e.currentTarget).get("q")?.toString() ?? "";
          router.push(`/search?q=${encodeURIComponent(q)}`);
          onClose();
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
          <input
            ref={inputRef}
            name="q"
            type="search"
            placeholder="Search phones, headphones, chargers…"
            className="field pl-12"
            aria-label="Search"
          />
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
          <X className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white animate-slide-in-left">
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
          <Logo />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label="Mobile">
          <p className="pb-2 text-xs font-medium uppercase tracking-[0.14em] text-neutral-500">Shop by category</p>
          <ul className="divide-y divide-neutral-100">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} onClick={onClose} className="flex items-center justify-between py-3.5">
                  {c.title} <ChevronDown className="h-4 w-4 -rotate-90 text-neutral-400" />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-3 border-t border-neutral-200 pt-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={onClose} className={clsx("text-lg", l.accent && "text-sale")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-neutral-200 p-5">
          <Link href="/account/login" onClick={onClose} className="flex items-center gap-2 text-sm">
            <User className="h-5 w-5" /> Log in / Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
