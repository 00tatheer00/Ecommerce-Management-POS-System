"use client";

import Link from "next/link";
import { useState } from "react";
import { Banknote, CircleCheck, Package } from "lucide-react";
import clsx from "clsx";
import { useCart, selectSubtotal } from "@/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/types";
import { ProductArt } from "@/components/product/product-art";

const cities = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Hyderabad", "Sialkot"];

const methods = [
  { id: "standard", label: "Standard delivery", eta: "2–4 working days", fee: SHIPPING_FEE },
  { id: "express", label: "Express delivery", eta: "Next working day (major cities)", fee: 600 },
] as const;

type PlacedOrder = { number: string; email: string; total: number; items: CartItem[]; city: string };

export function CheckoutForm() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const subtotal = useCart(selectSubtotal);
  const clear = useCart((s) => s.clear);
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("standard");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selected = methods.find((m) => m.id === method)!;
  const shipping = method === "standard" && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : selected.fee;
  const total = subtotal + shipping;

  if (!hydrated) return <div className="container-page mt-10 h-96 animate-pulse rounded-2xl bg-neutral-100" />;

  if (placed) return <Confirmation order={placed} />;

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-lg font-medium">Your cart is empty</p>
        <Link href="/collections/all" className="btn btn-dark mt-6">Continue shopping</Link>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSubmitting(true);
    // Next phase: this becomes a Server Action that inserts into Supabase `orders` and deducts stock.
    setTimeout(() => {
      const order: PlacedOrder = {
        number: `VX-${Math.floor(100000 + Math.random() * 900000)}`,
        email: String(data.get("email")),
        city: String(data.get("city")),
        total,
        items,
      };
      const history = JSON.parse(localStorage.getItem("voltix-orders") ?? "[]");
      localStorage.setItem("voltix-orders", JSON.stringify([{ ...order, createdAt: new Date().toISOString(), status: "pending", payment: "cod" }, ...history]));
      clear();
      setPlaced(order);
      setSubmitting(false);
      window.scrollTo({ top: 0 });
    }, 700);
  };

  return (
    <div className="lg:grid lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1fr_minmax(0,46%)]">
      <form onSubmit={onSubmit} className="container-page max-w-[640px] py-10 lg:ml-auto lg:mr-0 lg:pr-14">
        <Step title="Contact">
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" required />
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" defaultChecked className="h-4 w-4 accent-ink" /> Email me with news and offers
          </label>
        </Step>

        <Step title="Delivery">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" name="firstName" autoComplete="given-name" required />
            <Field label="Last name" name="lastName" autoComplete="family-name" required />
          </div>
          <Field label="Address" name="address" autoComplete="street-address" required />
          <Field label="Apartment, suite, etc. (optional)" name="address2" />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block text-neutral-600">City</span>
              <select name="city" required className="field" defaultValue="">
                <option value="" disabled>Select city</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <Field label="Postal code (optional)" name="postal" autoComplete="postal-code" />
          </div>
        </Step>

        <Step title="Shipping method">
          <div className="overflow-hidden rounded-xl border border-neutral-300">
            {methods.map((m, i) => {
              const fee = m.id === "standard" && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : m.fee;
              return (
                <label
                  key={m.id}
                  className={clsx(
                    "flex cursor-pointer items-center gap-3 px-4 py-4 text-sm",
                    i > 0 && "border-t border-neutral-300",
                    method === m.id && "bg-accent/5",
                  )}
                >
                  <input type="radio" name="method" checked={method === m.id} onChange={() => setMethod(m.id)} className="h-4 w-4 accent-ink" />
                  <span className="flex-1">
                    <span className="block font-medium">{m.label}</span>
                    <span className="text-neutral-500">{m.eta}</span>
                  </span>
                  <span className="font-medium">{fee === 0 ? "Free" : formatPrice(fee)}</span>
                </label>
              );
            })}
          </div>
        </Step>

        <Step title="Payment">
          <div className="rounded-xl border-2 border-ink bg-neutral-50 p-4">
            <p className="flex items-center gap-3 font-medium">
              <Banknote className="h-5 w-5" /> Cash on Delivery (COD)
            </p>
            <p className="mt-1.5 pl-8 text-sm text-neutral-600">Pay in cash when your order is delivered. Please keep the exact amount ready.</p>
          </div>
        </Step>

        <button type="submit" disabled={submitting} className="btn btn-dark mt-2 h-14 w-full text-base">
          {submitting ? "Placing order…" : `Complete order · ${formatPrice(total)}`}
        </button>
        <Link href="/cart" className="mt-5 block text-center text-sm text-accent underline-offset-4 hover:underline">
          Return to cart
        </Link>
      </form>

      <aside className="border-neutral-200 bg-neutral-50 max-lg:order-first max-lg:border-b lg:border-l">
        <div className="container-page max-w-[560px] py-10 lg:sticky lg:top-0 lg:ml-0 lg:pl-12">
          <ul className="space-y-4">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-4">
                <div className="relative">
                  <ProductArt icon={i.icon} color={i.color.hex} size="sm" className="h-16 w-16 rounded-lg border border-neutral-200" />
                  <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-neutral-600 px-1 text-[11px] font-semibold text-white">
                    {i.quantity}
                  </span>
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-medium">{i.title}</p>
                  <p className="text-neutral-500">{i.color.name}{i.option && ` / ${i.option}`}</p>
                </div>
                <p className="text-sm tabular-nums">{formatPrice(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-3">
            <input className="field bg-white" placeholder="Discount code" aria-label="Discount code" />
            <button type="button" className="btn border border-neutral-300 bg-white px-5 text-sm">Apply</button>
          </div>
          <dl className="mt-6 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(total)}</dd></div>
          </dl>
        </div>
      </aside>
    </div>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-neutral-600">{label}</span>
      <input className="field" {...props} />
    </label>
  );
}

function Confirmation({ order }: { order: PlacedOrder }) {
  return (
    <div className="container-page max-w-2xl py-16">
      <div className="flex items-center gap-4">
        <CircleCheck className="h-12 w-12 text-emerald-500" strokeWidth={1.5} />
        <div>
          <p className="text-sm text-neutral-500">Order {order.number}</p>
          <h1 className="text-2xl font-semibold md:text-3xl">Thank you for your order!</h1>
        </div>
      </div>
      <div className="mt-8 rounded-2xl border border-neutral-200 p-6">
        <p className="flex items-center gap-2 font-medium"><Package className="h-5 w-5" /> Your order is confirmed</p>
        <p className="mt-2 text-sm text-neutral-600">
          We&apos;ve sent a confirmation to <strong>{order.email}</strong>. Our team will call you to confirm before dispatch to {order.city}.
        </p>
        <ul className="mt-6 divide-y divide-neutral-100 border-t border-neutral-100">
          {order.items.map((i) => (
            <li key={i.key} className="flex justify-between py-3 text-sm">
              <span>{i.title} × {i.quantity}</span>
              <span className="tabular-nums">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-neutral-200 pt-4 font-semibold">
          <span>Total due on delivery</span>
          <span className="tabular-nums">{formatPrice(order.total)}</span>
        </div>
      </div>
      <Link href="/" className="btn btn-dark mt-8">Continue shopping</Link>
    </div>
  );
}
