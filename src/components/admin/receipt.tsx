"use client";

import QRCode from "qrcode";
import { forwardRef } from "react";
import type { Customer, Order, StoreSettings } from "@/lib/admin/types";

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "2-digit", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

/** QR code drawn as one SVG path (no async, no canvas). */
function Qr({ text, size = 104 }: { text: string; size?: number }) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      <rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}

const s = {
  root: { width: "72mm", padding: "3mm 2mm 6mm", margin: "0 auto", background: "#fff", color: "#000", fontFamily: "'Courier New', ui-monospace, monospace", fontSize: "11.5px", lineHeight: 1.35 } as const,
  center: { textAlign: "center" } as const,
  rule: { borderTop: "1px dashed #000", margin: "6px 0" } as const,
  solid: { borderTop: "2px solid #000", margin: "6px 0" } as const,
  row: { display: "flex", justifyContent: "space-between", gap: "8px" } as const,
  bold: { fontWeight: 700 } as const,
};

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div style={{ ...s.row, ...(strong ? s.bold : null) }}>
      <span>{label}</span>
      <span style={{ textAlign: "right" }}>{value}</span>
    </div>
  );
}

/**
 * 80mm thermal receipt laid out like an FBR (Pakistan) sales-tax invoice:
 * seller NTN/STRN, POS ID, itemised lines, sales tax included, and a QR code.
 * A real FBR invoice number needs the shop to be registered with FBR's POS integration (PRAL API).
 */
export const Receipt = forwardRef<HTMLDivElement, { order: Order; settings: StoreSettings; customer?: Customer }>(function Receipt(
  { order, settings, customer },
  ref,
) {
  const created = new Date(order.createdAt);
  const rate = settings.taxRate || 0;
  const taxable = order.total - order.shipping;
  const tax = rate > 0 ? Math.round((taxable - taxable / (1 + rate / 100)) * 100) / 100 : 0;
  const qty = order.items.reduce((n, i) => n + i.quantity, 0);
  const customerName = customer?.name ?? order.customerName;
  const customerPhone = customer?.phone || order.customerPhone;
  const payment = order.payment === "cod" ? "Cash on Delivery" : order.payment === "card" ? "Card" : "Cash";
  const qrText = [
    `INV:${order.number}`,
    settings.ntn && `NTN:${settings.ntn}`,
    settings.posId && `POS:${settings.posId}`,
    `DT:${created.toISOString()}`,
    `AMT:${order.total}`,
    `TAX:${tax}`,
  ].filter(Boolean).join("|");

  return (
    <div ref={ref} style={s.root}>
      <div style={s.center}>
        <div style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "1px", fontFamily: "Arial, sans-serif" }}>{settings.storeName.toUpperCase()}</div>
        <div>{settings.address}</div>
        <div>Ph: {settings.phone}</div>
        {settings.ntn && <div>NTN: {settings.ntn}</div>}
        {settings.strn && <div>STRN: {settings.strn}</div>}
      </div>
      <div style={s.solid} />
      <div style={{ ...s.center, ...s.bold, fontSize: "13px", letterSpacing: "1px" }}>SALES TAX INVOICE</div>
      {order.status === "cancelled" && <div style={{ ...s.center, ...s.bold }}>*** CANCELLED ***</div>}
      <div style={s.rule} />
      <Row label="Invoice #" value={order.number} strong />
      <Row label="Date" value={dateFmt.format(created)} />
      <Row label="Time" value={timeFmt.format(created)} />
      {settings.posId && <Row label="POS ID" value={settings.posId} />}
      <Row label="Cashier" value={order.cashier ?? (order.channel === "online" ? "Online store" : "Admin")} />
      <Row label="Customer" value={customerName ?? "Walk-in"} />
      {customerPhone && <Row label="Phone" value={customerPhone} />}
      {order.address && <div style={{ marginTop: "2px" }}>Address: {order.address}</div>}
      <div style={s.rule} />
      <div style={{ ...s.row, ...s.bold }}>
        <span style={{ flex: 1 }}>Item</span>
        <span style={{ width: "28px", textAlign: "right" }}>Qty</span>
        <span style={{ width: "64px", textAlign: "right" }}>Rate</span>
        <span style={{ width: "72px", textAlign: "right" }}>Amount</span>
      </div>
      <div style={s.rule} />
      {order.items.map((item, i) => (
        <div key={i} style={{ marginBottom: "4px" }}>
          <div>{item.title}{item.option ? ` (${item.option})` : ""}</div>
          <div style={s.row}>
            <span style={{ flex: 1 }} />
            <span style={{ width: "28px", textAlign: "right" }}>{item.quantity}</span>
            <span style={{ width: "64px", textAlign: "right" }}>{item.price.toLocaleString("en-US")}</span>
            <span style={{ width: "72px", textAlign: "right" }}>{money(item.price * item.quantity)}</span>
          </div>
        </div>
      ))}
      <div style={s.rule} />
      <Row label={`Items: ${order.items.length}   Qty: ${qty}`} value="" />
      <Row label="Gross amount" value={money(order.subtotal)} />
      {order.discount > 0 && <Row label="Discount" value={`-${money(order.discount)}`} />}
      {order.shipping > 0 && <Row label="Delivery" value={money(order.shipping)} />}
      {rate > 0 && <Row label={`Sales tax ${rate}% (incl.)`} value={money(tax)} />}
      <div style={s.solid} />
      <div style={{ ...s.row, fontSize: "16px", fontWeight: 800 }}>
        <span>NET TOTAL</span>
        <span>Rs {money(order.total)}</span>
      </div>
      <div style={s.solid} />
      <Row label="Payment" value={payment} />
      {order.tendered != null && <Row label="Cash received" value={money(order.tendered)} />}
      {order.changeDue != null && <Row label="Change" value={money(order.changeDue)} strong />}
      <div style={s.rule} />
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Qr text={qrText} />
        <div style={{ fontSize: "10.5px" }}>
          <div style={s.bold}>FBR POS Invoice</div>
          {settings.posId ? (
            <div>POS ID: {settings.posId}</div>
          ) : (
            <div>FBR integration not set up</div>
          )}
          <div style={{ marginTop: "4px" }}>Prices include sales tax.</div>
        </div>
      </div>
      <div style={s.rule} />
      <div style={{ ...s.center, fontSize: "11px" }}>{settings.receiptFooter}</div>
      <div style={{ ...s.center, marginTop: "6px", fontSize: "10px" }}>*** {order.number} ***</div>
    </div>
  );
});

/** Prints a receipt element on its own 80mm-wide page (sized to the receipt's length). */
export function printReceipt(el: HTMLElement | null) {
  if (!el) return;
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  const heightMm = Math.ceil((el.offsetHeight * 25.4) / 96) + 8;
  doc.open();
  doc.write(`<!doctype html><html><head><title>Receipt</title><style>
    @page { size: 80mm ${heightMm}mm; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  </style></head><body>${el.outerHTML}</body></html>`);
  doc.close();
  const win = frame.contentWindow!;
  const done = () => setTimeout(() => frame.remove(), 500);
  win.onafterprint = done;
  setTimeout(() => {
    win.focus();
    win.print();
    setTimeout(done, 60000);
  }, 50);
}
