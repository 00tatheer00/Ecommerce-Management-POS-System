"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import {
  Banknote,
  Barcode,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Loader2,
  Maximize,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Search,
  ShoppingCart,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import clsx from "clsx";
import { categories } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import type { OptionValue, Product } from "@/lib/types";
import type { Order, StoreSettings } from "@/lib/admin/types";
import { completeSale } from "@/app/pos/actions";
import { Receipt, printReceipt } from "@/components/admin/receipt";
import { InstallButton, OfflineBar, useOnline } from "@/components/pwa/pwa";

type Line = { key: string; product: Product; option?: OptionValue; qty: number };

const unit = (l: Line) => l.product.price + (l.option?.priceDelta ?? 0);

// Cashier name is remembered on this device.
const CASHIER_KEY = "voltix-pos-cashier";
const cashierListeners = new Set<() => void>();
const subscribeCashier = (cb: () => void) => {
  cashierListeners.add(cb);
  return () => cashierListeners.delete(cb);
};
const setCashierName = (name: string) => {
  localStorage.setItem(CASHIER_KEY, name);
  cashierListeners.forEach((l) => l());
};

// Live clock without hydration mismatches (server renders nothing).
const subscribeClock = (cb: () => void) => {
  const id = setInterval(cb, 15000);
  return () => clearInterval(id);
};
const clockFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const getClock = () => clockFmt.format(Date.now()).replace(",", " ·");

export function PosTerminal({ products, settings, today }: { products: Product[]; settings: StoreSettings; today: { count: number; total: number } }) {
  const cashier = useSyncExternalStore(subscribeCashier, () => localStorage.getItem(CASHIER_KEY) || "Cashier 1", () => "Cashier 1");
  const clock = useSyncExternalStore(subscribeClock, getClock, () => "");
  const online = useOnline();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [lines, setLines] = useState<Line[]>([]);
  const [picker, setPicker] = useState<Product | null>(null);
  const [showCustomer, setShowCustomer] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "" });
  const [discountMode, setDiscountMode] = useState<"amount" | "percent">("amount");
  const [discountValue, setDiscountValue] = useState("");
  const [payment, setPayment] = useState<"cash" | "card">("cash");
  const [tendered, setTendered] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [done, setDone] = useState<Order | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [pending, startSale] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);

  const inCart = (id: string) => lines.filter((l) => l.product.id === id).reduce((n, l) => n + l.qty, 0);
  const available = (p: Product) => p.stock - inCart(p.id);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!q || `${p.title} ${p.brand} ${p.sku} ${p.barcode}`.toLowerCase().includes(q)),
    );
  }, [products, query, category]);

  const subtotal = lines.reduce((s, l) => s + unit(l) * l.qty, 0);
  const rawDiscount = Number(discountValue) || 0;
  const discount = Math.min(subtotal, Math.max(0, Math.round(discountMode === "percent" ? (subtotal * Math.min(rawDiscount, 100)) / 100 : rawDiscount)));
  const total = subtotal - discount;
  const tax = settings.taxRate > 0 ? total - total / (1 + settings.taxRate / 100) : 0;
  const cash = tendered === "" ? total : Number(tendered) || 0;
  const change = cash - total;
  const items = lines.reduce((n, l) => n + l.qty, 0);
  const canCharge = online && lines.length > 0 && !pending && (payment === "card" || cash >= total);

  const quickCash = useMemo(() => {
    const out = new Set<number>();
    for (const step of [100, 500, 1000, 5000]) {
      const v = Math.ceil(total / step) * step;
      if (v > total) out.add(v);
    }
    return [...out].sort((a, b) => a - b).slice(0, 3);
  }, [total]);

  const notify = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash((m) => (m === msg ? null : m)), 1800);
  };

  const add = (product: Product, option?: OptionValue) => {
    if (product.options && !option) return setPicker(product);
    if (available(product) <= 0) return notify(`${product.title} is out of stock`);
    const key = `${product.id}|${option?.label ?? ""}`;
    setError(null);
    setLines((prev) =>
      prev.some((l) => l.key === key)
        ? prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { key, product, option, qty: 1 }],
    );
    setPicker(null);
  };

  const setQty = (key: string, qty: number) => {
    setLines((prev) =>
      prev.flatMap((l) => {
        if (l.key !== key) return [l];
        if (qty <= 0) return [];
        const max = l.product.stock - (inCart(l.product.id) - l.qty);
        return [{ ...l, qty: Math.min(qty, max) }];
      }),
    );
  };

  const reset = () => {
    setLines([]);
    setCustomer({ name: "", phone: "" });
    setShowCustomer(false);
    setDiscountValue("");
    setTendered("");
    setPayment("cash");
    setError(null);
  };

  const charge = () => {
    if (!canCharge) return;
    setError(null);
    startSale(async () => {
      const result = await completeSale({
        items: lines.map((l) => ({ productId: l.product.id, option: l.option?.label, quantity: l.qty })),
        payment,
        discount,
        tendered: payment === "cash" ? cash : undefined,
        customer,
        cashier,
      });
      if ("error" in result) return setError(result.error);
      reset();
      setCartOpen(false);
      setDone(result.order);
    });
  };

  // Barcode scanners type the code and press Enter.
  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const code = query.trim().toLowerCase();
    if (!code) return;
    const exact = products.find((p) => p.barcode.toLowerCase() === code || p.sku.toLowerCase() === code);
    const hit = exact ?? (results.length === 1 ? results[0] : undefined);
    if (hit) {
      add(hit);
      setQuery("");
    } else notify("No product with that barcode");
  };

  // Keyboard shortcuts: F2 search, F9 charge, Esc close dialogs.
  const chargeRef = useRef(charge);
  useEffect(() => {
    chargeRef.current = charge;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "F9") {
        e.preventDefault();
        chargeRef.current();
      } else if (e.key === "Escape") {
        setPicker(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-3 bg-ink px-3 text-white md:px-5">
        <Link href="/admin" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-ink">V</span>
          <span className="max-sm:hidden">{settings.storeName}</span>
        </Link>
        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70">POS</span>
        <div className="ml-2 hidden items-center gap-5 text-xs text-white/60 lg:flex">
          <span>Today: <b className="text-white tabular-nums">{today.count}</b> sales · <b className="text-white tabular-nums">{formatPrice(today.total)}</b></span>
          {settings.posId && <span>Terminal {settings.posId}</span>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <InstallButton label="Install POS" className="flex h-8 items-center gap-1.5 rounded-full bg-lime px-3 text-xs font-bold text-ink max-sm:hidden" />
          <span className="text-xs tabular-nums text-white/60 max-md:hidden">{clock}</span>
          <label className="flex items-center gap-1.5 rounded-full bg-white/10 py-1 pl-2.5 pr-1 text-xs">
            <UserRound className="h-3.5 w-3.5 text-white/60" />
            <input
              value={cashier}
              onChange={(e) => setCashierName(e.target.value)}
              className="w-24 bg-transparent font-semibold outline-none"
              aria-label="Cashier name"
            />
          </label>
          <Link href="/admin/orders?status=completed" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" title="POS sales"><ReceiptText className="h-4 w-4" /></Link>
          <Link href="/admin" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" title="Admin panel"><LayoutDashboard className="h-4 w-4" /></Link>
          <button
            type="button"
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 max-md:hidden"
            title="Full screen"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </div>
      </header>
      <OfflineBar message="No internet connection. Sales can't be completed until you're back online." />

      <div className="flex min-h-0 flex-1">
        {/* Catalogue */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="space-y-3 p-3 md:p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                ref={searchRef}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKey}
                placeholder="Search products or scan barcode (F2)"
                className="h-12 w-full rounded-2xl border border-line bg-white pl-12 pr-12 text-[15px] outline-none focus:border-ink"
                aria-label="Search products or scan barcode"
              />
              <Barcode className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            </div>
            <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 md:-mx-4 md:px-4">
              {[{ slug: "all", title: "All" }, ...categories].map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategory(c.slug)}
                  className={clsx(
                    "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
                    category === c.slug ? "bg-ink text-white" : "bg-white text-ink hover:bg-white/70",
                  )}
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-24 md:px-4 lg:pb-4">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {results.map((p) => {
                const left = available(p);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => add(p)}
                      disabled={left <= 0}
                      className="group flex h-full w-full flex-col rounded-2xl bg-white p-2.5 text-left transition hover:shadow-[0_6px_24px_rgba(0,0,0,0.08)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="relative block aspect-[4/3] rounded-xl bg-surface">
                        {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="200px" className="object-contain p-2 transition group-hover:scale-105" />}
                        <span
                          className={clsx(
                            "absolute right-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                            left <= 0 ? "bg-red-600 text-white" : left <= settings.lowStockThreshold ? "bg-amber-100 text-amber-900" : "bg-white/90 text-ink",
                          )}
                        >
                          {left <= 0 ? "Out" : `${left} left`}
                        </span>
                      </span>
                      <span className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug">{p.title}</span>
                      <span className="mt-auto flex items-end justify-between pt-1.5">
                        <span className="text-sm font-extrabold tabular-nums">{formatPrice(p.price)}</span>
                        {p.options && <span className="text-[10px] font-semibold text-muted">{p.options.values.length} options</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {results.length === 0 && <p className="py-20 text-center text-muted">No products match “{query}”.</p>}
          </div>
        </section>

        {/* Cart */}
        <aside
          className={clsx(
            "w-full flex-col border-l border-line bg-white lg:static lg:flex lg:w-[400px] xl:w-[440px]",
            cartOpen ? "fixed inset-0 z-40 flex" : "hidden",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
            <p className="flex items-center gap-2 font-bold">
              <ShoppingCart className="h-5 w-5" /> Current sale
              {items > 0 && <span className="rounded-full bg-ink px-2 py-0.5 text-xs text-white tabular-nums">{items}</span>}
            </p>
            <div className="flex items-center gap-1">
              {lines.length > 0 && (
                <button type="button" onClick={() => confirm("Clear this sale?") && reset()} className="rounded-full px-3 py-1.5 text-xs font-semibold text-sale hover:bg-red-50">
                  Clear
                </button>
              )}
              <button type="button" onClick={() => setCartOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface lg:hidden" aria-label="Close cart"><X className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {lines.length === 0 ? (
              <div className="grid h-full place-items-center p-8 text-center text-muted">
                <div>
                  <Barcode className="mx-auto h-10 w-10 text-line" />
                  <p className="mt-3 text-sm">Scan a barcode or tap a product to start a sale.</p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {lines.map((l) => (
                  <li key={l.key} className="flex gap-3 px-4 py-3">
                    <span className="relative h-12 w-12 shrink-0 rounded-lg bg-surface">
                      {l.product.images[0] && <Image src={l.product.images[0]} alt="" fill sizes="48px" className="object-contain p-1" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-1 text-sm font-semibold">{l.product.title}</p>
                        <button type="button" onClick={() => setQty(l.key, 0)} className="text-muted hover:text-sale" aria-label={`Remove ${l.product.title}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <p className="text-xs text-muted">{l.option ? `${l.option.label} · ` : ""}{formatPrice(unit(l))}</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-line">
                          <button type="button" onClick={() => setQty(l.key, l.qty - 1)} className="grid h-8 w-8 place-items-center" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                          <input
                            value={l.qty}
                            onChange={(e) => setQty(l.key, Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))}
                            className="w-9 bg-transparent text-center text-sm font-bold tabular-nums outline-none"
                            inputMode="numeric"
                            aria-label="Quantity"
                          />
                          <button type="button" onClick={() => setQty(l.key, l.qty + 1)} className="grid h-8 w-8 place-items-center" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <p className="font-bold tabular-nums">{formatPrice(unit(l) * l.qty)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="shrink-0 space-y-3 border-t border-line bg-[#fafaf8] p-4">
            {/* Customer */}
            {showCustomer ? (
              <div className="grid grid-cols-2 gap-2">
                <input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Customer name" className="field h-10 text-sm" />
                <input value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="Phone (03XX…)" inputMode="tel" className="field h-10 text-sm" />
              </div>
            ) : (
              <button type="button" onClick={() => setShowCustomer(true)} className="flex items-center gap-2 text-sm font-semibold text-accent">
                <UserRound className="h-4 w-4" /> Add customer <span className="font-normal text-muted">(optional, walk-in by default)</span>
              </button>
            )}

            {/* Discount */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted">Discount</span>
              <div className="ml-auto flex rounded-full bg-surface p-0.5 text-xs font-bold">
                {(["amount", "percent"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => setDiscountMode(m)} className={clsx("rounded-full px-3 py-1", discountMode === m && "bg-white shadow-sm")}>
                    {m === "amount" ? "Rs" : "%"}
                  </button>
                ))}
              </div>
              <input
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value.replace(/[^\d.]/g, ""))}
                placeholder="0"
                inputMode="decimal"
                className="h-9 w-24 rounded-full border border-line bg-white px-3 text-right text-sm tabular-nums outline-none focus:border-ink"
                aria-label="Discount"
              />
            </div>

            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd className="tabular-nums">−{formatPrice(discount)}</dd></div>}
              {settings.taxRate > 0 && (
                <div className="flex justify-between text-xs text-muted"><dt>Incl. sales tax {settings.taxRate}%</dt><dd className="tabular-nums">{formatPrice(Math.round(tax))}</dd></div>
              )}
              <div className="flex items-end justify-between pt-1"><dt className="font-bold">Total</dt><dd className="text-2xl font-extrabold tracking-tight tabular-nums">{formatPrice(total)}</dd></div>
            </dl>

            {/* Payment */}
            <div className="grid grid-cols-2 gap-2">
              {([["cash", "Cash", Banknote], ["card", "Card", CreditCard]] as const).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPayment(value)}
                  className={clsx(
                    "flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition",
                    payment === value ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink",
                  )}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            {payment === "cash" && lines.length > 0 && (
              <div className="space-y-2">
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setTendered("")} className={clsx("flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold", tendered === "" ? "border-ink bg-ink/5" : "border-line bg-white")}>Exact</button>
                  {quickCash.map((v) => (
                    <button key={v} type="button" onClick={() => setTendered(String(v))} className={clsx("flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold tabular-nums", tendered === String(v) ? "border-ink bg-ink/5" : "border-line bg-white")}>
                      {v.toLocaleString("en-US")}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3 focus-within:border-ink">
                    <span className="text-xs font-semibold text-muted">Cash received</span>
                    <input
                      value={tendered}
                      onChange={(e) => setTendered(e.target.value.replace(/\D/g, ""))}
                      placeholder={String(total)}
                      inputMode="numeric"
                      className="h-10 min-w-0 flex-1 bg-transparent text-right font-bold tabular-nums outline-none"
                    />
                  </label>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase text-muted">Change</p>
                    <p className={clsx("text-lg font-extrabold tabular-nums", change < 0 ? "text-sale" : "text-emerald-700")}>{formatPrice(Math.max(0, change))}</p>
                  </div>
                </div>
                {change < 0 && <p className="text-xs font-semibold text-sale">Short by {formatPrice(-change)}</p>}
              </div>
            )}

            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}

            <button
              type="button"
              onClick={charge}
              disabled={!canCharge}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-base font-extrabold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {pending ? "Processing…" : `Charge ${formatPrice(total)}`}
              {!pending && <kbd className="ml-1 rounded bg-white/20 px-1.5 text-[10px] font-bold">F9</kbd>}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile cart bar */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="fixed inset-x-3 bottom-3 z-30 flex h-14 items-center justify-between rounded-2xl bg-ink px-5 font-bold text-white shadow-xl lg:hidden"
      >
        <span className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" /> {items} items</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </button>

      {flash && (
        <div role="status" className="fixed left-1/2 top-20 z-50 -translate-x-1/2 animate-fade-in rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lg">{flash}</div>
      )}

      {picker?.options && (
        <Modal onClose={() => setPicker(null)} title={picker.title}>
          <p className="mb-3 text-sm text-muted">Choose {picker.options.name.toLowerCase()}</p>
          <div className="grid gap-2">
            {picker.options.values.map((v) => (
              <button key={v.label} type="button" onClick={() => add(picker, v)} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-left font-semibold hover:border-ink">
                {v.label}
                <span className="tabular-nums">{formatPrice(picker.price + v.priceDelta)}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {done && <SaleComplete order={done} settings={settings} onClose={() => { setDone(null); searchRef.current?.focus(); }} />}
    </div>
  );
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className={clsx("max-h-[92dvh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl", wide ? "max-w-3xl" : "max-w-md")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SaleComplete({ order, settings, onClose }: { order: Order; settings: StoreSettings; onClose: () => void }) {
  const receipt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key.toLowerCase() === "p") {
        e.preventDefault();
        printReceipt(receipt.current);
      } else if (e.key === "Escape" || e.key.toLowerCase() === "n") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Modal title="Sale complete" onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col">
          <div className="rounded-2xl bg-emerald-50 p-5 text-emerald-900">
            <CheckCircle2 className="h-8 w-8" />
            <p className="mt-3 text-sm font-semibold">{order.number} · {order.payment === "card" ? "Card" : "Cash"}</p>
            <p className="text-3xl font-extrabold tabular-nums">{formatPrice(order.total)}</p>
          </div>
          {order.changeDue != null && (
            <div className="mt-3 rounded-2xl bg-ink p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Change due</p>
              <p className="text-4xl font-extrabold tabular-nums text-lime">{formatPrice(order.changeDue)}</p>
              <p className="mt-1 text-sm text-white/60">Cash received {formatPrice(order.tendered ?? order.total)}</p>
            </div>
          )}
          <div className="mt-auto grid gap-2 pt-6">
            <button type="button" onClick={() => printReceipt(receipt.current)} className="btn btn-dark h-12 text-sm">
              <Printer className="h-4 w-4" /> Print receipt <kbd className="rounded bg-white/20 px-1.5 text-[10px]">Enter</kbd>
            </button>
            <button type="button" onClick={onClose} className="btn btn-outline h-12 text-sm">
              New sale <kbd className="rounded bg-ink/10 px-1.5 text-[10px]">Esc</kbd>
            </button>
          </div>
        </div>
        <div className="rounded-2xl bg-surface p-3">
          <div className="max-h-[60dvh] overflow-y-auto rounded-lg shadow-sm">
            <Receipt ref={receipt} order={order} settings={settings} />
          </div>
        </div>
      </div>
    </Modal>
  );
}
