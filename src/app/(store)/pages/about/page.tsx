import type { Metadata } from "next";
import Link from "next/link";
import { TrustBar } from "@/components/home/trust-bar";

export const metadata: Metadata = { title: "About us" };

const stats = [
  ["25,000+", "Happy customers"],
  ["300+", "Genuine products"],
  ["40+", "Cities delivered"],
  ["4.8★", "Average rating"],
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page pt-16 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">Our story</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
          Great tech should be easy to buy.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-neutral-600">
          Voltix started with a simple idea: genuine gadgets, honest prices, and delivery you can pay for at your door.
          Shop online or visit our store, where the same inventory powers both.
        </p>
      </section>
      <section className="container-page mt-16">
        <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {stats.map(([n, l]) => (
            <li key={l} className="rounded-2xl bg-neutral-50 p-8 text-center">
              <p className="text-3xl font-semibold md:text-4xl">{n}</p>
              <p className="mt-2 text-sm text-neutral-500">{l}</p>
            </li>
          ))}
        </ul>
      </section>
      <TrustBar />
      <section className="container-page mt-16 text-center">
        <Link href="/collections/all" className="btn btn-dark">Start shopping</Link>
      </section>
    </>
  );
}
