"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import {
  Boxes,
  ExternalLink,
  LogOut,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Users,
  X,
} from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "./admin-data";
import { logout } from "@/app/admin/login/actions";
import { Logo } from "@/components/layout/logo";

const nav = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: ShoppingCart },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/inventory", label: "Inventory", Icon: Boxes },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f6f4] lg:grid lg:grid-cols-[256px_1fr]">
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo light />
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70">Admin</span>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* usePathname reads the URL, so the active-state nav streams in behind a plain fallback. */}
        <Suspense fallback={<SideNavLinks active={null} pending={0} onNavigate={() => setOpen(false)} />}>
          <SideNav onNavigate={() => setOpen(false)} />
        </Suspense>
        <div className="mt-auto space-y-2 p-4">
          <div className="rounded-2xl bg-white/[0.06] p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold"><Store className="h-4 w-4 text-lime" /> POS terminal</p>
            <p className="mt-1 text-xs text-white/50">Sell in store, scan barcodes, print receipts.</p>
            <Link href="/pos" className="btn btn-lime mt-3 h-9 w-full text-xs">Open POS</Link>
          </div>
          <Link href="/" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white">
            View store <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/85 px-4 backdrop-blur md:px-8">
          <button type="button" className="icon-btn -ml-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm text-muted max-sm:hidden">Voltix Store · Admin</p>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/pos" className="btn btn-lime h-9 px-4 text-sm"><Store className="h-4 w-4" /> POS</Link>
            <Link href="/admin/products/new" className="btn btn-dark h-9 px-4 text-sm max-sm:hidden">+ Add product</Link>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-bold text-white" title="Store owner">VA</span>
            <form action={logout}>
              <button type="submit" className="icon-btn h-9 w-9" aria-label="Sign out" title="Sign out"><LogOut className="h-4 w-4" /></button>
            </form>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

function SideNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const pending = useAdmin((s) => s.orders.filter((o) => o.status === "pending").length);
  return <SideNavLinks active={pathname} pending={pending} onNavigate={onNavigate} />;
}

function SideNavLinks({ active: pathname, pending, onNavigate }: { active: string | null; pending: number; onNavigate: () => void }) {
  return (
    <nav className="mt-4 px-3" aria-label="Admin">
      <ul className="space-y-1">
        {nav.map(({ href, label, Icon }) => {
          const active = pathname !== null && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                className={clsx(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-white text-ink" : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
                {label === "Orders" && pending > 0 && (
                  <span className="ml-auto rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold text-ink">{pending}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
