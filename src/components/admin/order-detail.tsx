"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useTransition } from "react";
import { ArrowLeft, Check, Loader2, Mail, MapPin, Phone, Printer, StickyNote, UserRound } from "lucide-react";
import clsx from "clsx";
import { useAdmin } from "./admin-data";
import { formatDateTime, formatPrice, onlineFlow, statusMeta } from "@/lib/admin/format";
import { Card, CardHeader, ChannelBadge, StatusBadge } from "./ui";
import { Receipt, printReceipt } from "./receipt";
import type { OrderStatus } from "@/lib/admin/types";

export function OrderDetail({ id }: { id: string }) {
  const order = useAdmin((s) => s.orders.find((o) => o.id === id));
  const customers = useAdmin((s) => s.customers);
  const saveStatus = useAdmin((s) => s.setOrderStatus);
  const settings = useAdmin((s) => s.settings);
  const [saving, startSaving] = useTransition();
  const receipt = useRef<HTMLDivElement>(null);
  const setStatus = (orderId: string, status: OrderStatus) => {
    if (status === "cancelled" && !confirm("Cancel this order? Its items go back into stock.")) return;
    startSaving(async () => {
      await saveStatus(orderId, status);
    });
  };

  if (!order) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-semibold">Order not found</p>
        <Link href="/admin/orders" className="btn btn-dark mt-6">Back to orders</Link>
      </div>
    );
  }

  const customer = customers.find((c) => c.id === order.customerId);
  const step = onlineFlow.indexOf(order.status);
  const next = order.channel === "online" && step >= 0 && step < onlineFlow.length - 1 ? onlineFlow[step + 1] : null;

  return (
    <>
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Orders</Link>
      <div className="mb-6 mt-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em] md:text-3xl">{order.number}</h1>
          <StatusBadge status={order.status} />
          <ChannelBadge channel={order.channel} />
          <span className="text-sm text-muted">{formatDateTime(order.createdAt)}</span>
        </div>
        <div className="flex gap-2">
          {saving && <span className="flex items-center gap-1.5 self-center text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Saving…</span>}
          <button type="button" onClick={() => printReceipt(receipt.current)} className="btn btn-outline h-10 px-4 text-sm"><Printer className="h-4 w-4" /> Print receipt</button>
          {order.status !== "cancelled" && order.status !== "delivered" && order.status !== "completed" && (
            <button type="button" disabled={saving} onClick={() => setStatus(order.id, "cancelled")} className="btn h-10 border border-sale/30 px-4 text-sm text-sale hover:bg-sale/5">Cancel order</button>
          )}
          {next && (
            <button type="button" disabled={saving} onClick={() => setStatus(order.id, next)} className="btn btn-dark h-10 px-4 text-sm disabled:opacity-60">
              Mark as {statusMeta[next].label.toLowerCase()}
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {order.channel === "online" && order.status !== "cancelled" && (
            <Card className="p-5 md:p-6">
              <ol className="grid grid-cols-4 gap-2">
                {onlineFlow.map((s, i) => (
                  <li key={s} className="text-center">
                    <div className="flex items-center">
                      <span className={clsx("h-0.5 flex-1", i === 0 ? "bg-transparent" : i <= step ? "bg-ink" : "bg-line")} />
                      <span className={clsx("grid h-8 w-8 place-items-center rounded-full text-xs font-bold", i <= step ? "bg-ink text-white" : "bg-surface text-muted")}>
                        {i < step ? <Check className="h-4 w-4" /> : i + 1}
                      </span>
                      <span className={clsx("h-0.5 flex-1", i === onlineFlow.length - 1 ? "bg-transparent" : i < step ? "bg-ink" : "bg-line")} />
                    </div>
                    <p className={clsx("mt-2 text-xs font-semibold", i <= step ? "text-ink" : "text-muted")}>{statusMeta[s].label}</p>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          <Card>
            <CardHeader title={`Items (${order.items.reduce((n, i) => n + i.quantity, 0)})`} />
            <ul className="divide-y divide-line px-5 md:px-6">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex items-center gap-4 py-4">
                  <span className="relative h-14 w-14 shrink-0 rounded-xl bg-surface"><Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1.5" /></span>
                  <div className="flex-1">
                    <p className="font-semibold">{i.title}</p>
                    {i.option && <p className="text-xs text-muted">{i.option}</p>}
                  </div>
                  <p className="text-sm text-muted tabular-nums">{formatPrice(i.price)} × {i.quantity}</p>
                  <p className="w-28 text-right font-semibold tabular-nums">{formatPrice(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line p-5 text-sm md:p-6">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd className="tabular-nums">−{formatPrice(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{order.shipping ? formatPrice(order.shipping) : "Free"}</dd></div>
              <div className="flex justify-between pt-2 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(order.total)}</dd></div>
              <div className="flex justify-between text-muted"><dt>Payment</dt><dd className="font-semibold uppercase">{order.payment === "cod" ? "Cash on Delivery" : order.payment}</dd></div>
              {order.tendered != null && <div className="flex justify-between text-muted"><dt>Cash received</dt><dd className="tabular-nums">{formatPrice(order.tendered)}</dd></div>}
              {order.changeDue != null && <div className="flex justify-between text-muted"><dt>Change given</dt><dd className="tabular-nums">{formatPrice(order.changeDue)}</dd></div>}
              {order.cashier && <div className="flex justify-between text-muted"><dt>Cashier</dt><dd>{order.cashier}</dd></div>}
            </dl>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Customer" />
            <div className="space-y-3 p-5 text-sm md:p-6">
              {customer ? (
                <>
                  <p className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-bold text-white">{customer.name[0]}</span>
                    <span className="font-semibold">{customer.name}</span>
                  </p>
                  <p className="flex items-center gap-2 text-muted"><Mail className="h-4 w-4" /> {customer.email}</p>
                  <p className="flex items-center gap-2 text-muted"><Phone className="h-4 w-4" /> {customer.phone}</p>
                </>
              ) : order.customerName || order.customerPhone ? (
                <>
                  <p className="flex items-center gap-2 font-semibold"><UserRound className="h-4 w-4" /> {order.customerName ?? "Customer"}</p>
                  {order.customerPhone && <p className="flex items-center gap-2 text-muted"><Phone className="h-4 w-4" /> {order.customerPhone}</p>}
                </>
              ) : (
                <p className="text-muted">Walk-in customer (POS sale)</p>
              )}
            </div>
          </Card>
          {order.note && (
            <Card>
              <CardHeader title="Note" />
              <p className="flex gap-2 p-5 text-sm text-muted md:p-6"><StickyNote className="h-4 w-4 shrink-0" /> {order.note}</p>
            </Card>
          )}
          {order.address && (
            <Card>
              <CardHeader title="Delivery address" />
              <p className="flex gap-2 p-5 text-sm text-muted md:p-6"><MapPin className="h-4 w-4 shrink-0" /> {order.address}</p>
            </Card>
          )}
          <Card>
            <CardHeader title="Change status" />
            <div className="p-5 md:p-6">
              <select
                value={order.status}
                disabled={saving}
                onChange={(e) => setStatus(order.id, e.target.value as typeof order.status)}
                className="field h-11 text-sm"
                aria-label="Order status"
              >
                {(order.channel === "online" ? [...onlineFlow, "cancelled" as const] : (["completed", "cancelled"] as const)).map((s) => (
                  <option key={s} value={s}>{statusMeta[s].label}</option>
                ))}
              </select>
            </div>
          </Card>
        </div>
      </div>
      {/* Off-screen copy of the 80mm receipt, used by "Print receipt". */}
      <div aria-hidden className="pointer-events-none fixed -left-[9999px] top-0">
        <Receipt ref={receipt} order={order} settings={settings} customer={customer} />
      </div>
    </>
  );
}
