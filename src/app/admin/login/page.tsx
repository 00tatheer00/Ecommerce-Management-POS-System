import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Admin login | Voltix", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen bg-ink lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_70%,rgba(43,89,255,0.45),transparent)]" />
        <div className="relative"><Logo light /></div>
        <div className="relative mt-auto">
          <p className="eyebrow text-lime">Store admin</p>
          <h1 className="mt-4 max-w-md text-5xl font-extrabold leading-[1.05] tracking-[-0.04em]">Run your store and POS from one place.</h1>
          <p className="mt-4 max-w-sm text-white/60">Orders, products, inventory and customers, online and in-store.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Logo /></div>
          <h2 className="mt-8 text-3xl font-extrabold tracking-[-0.03em] lg:mt-0">Sign in</h2>
          <p className="mt-2 text-muted">Admin access only.</p>
          {/* The ?next= return path comes from the URL, so the form streams in behind a fallback. */}
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
