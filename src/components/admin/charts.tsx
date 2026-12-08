"use client";

import { useState } from "react";
import clsx from "clsx";
import { formatCompact, formatDate, formatPrice } from "@/lib/admin/format";
import { categories } from "@/lib/data";

/* Chart colors: categorical slots validated for CVD separation (online = blue, POS = orange).
   Orange sits under 3:1 on white, so values are always shown as visible labels or in the table view. */
export const SERIES = { online: "#2b59ff", pos: "#f47230" } as const;

type Day = { date: string; online: number; pos: number };

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
}

/** Daily revenue as stacked bars (online + POS). Each column is its own hover/focus target. */
export function RevenueChart({ data }: { data: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const max = niceMax(Math.max(...data.map((d) => d.online + d.pos)));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = data.length > 14 ? 5 : 1;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <ul className="flex gap-4 text-xs text-muted">
          <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES.online }} /> Online</li>
          <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES.pos }} /> POS</li>
        </ul>
        <button type="button" onClick={() => setAsTable((v) => !v)} className="text-xs font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">
          {asTable ? "Show chart" : "View as table"}
        </button>
      </div>

      {asTable ? (
        <div className="max-h-[300px] overflow-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface text-left text-xs text-muted">
              <tr><th className="px-3 py-2 font-semibold">Date</th><th className="px-3 py-2 text-right font-semibold">Online</th><th className="px-3 py-2 text-right font-semibold">POS</th><th className="px-3 py-2 text-right font-semibold">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {data.map((d) => (
                <tr key={d.date}>
                  <td className="px-3 py-2">{formatDate(d.date)}</td>
                  <td className="px-3 py-2 text-right">{formatPrice(d.online)}</td>
                  <td className="px-3 py-2 text-right">{formatPrice(d.pos)}</td>
                  <td className="px-3 py-2 text-right font-semibold">{formatPrice(d.online + d.pos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative h-[300px] pl-12">
          {/* Recessive grid + y labels */}
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 flex items-center" style={{ bottom: `${(t / max) * 100}%`, transform: "translateY(50%)" }}>
              <span className="w-11 pr-2 text-right text-[11px] tabular-nums text-muted">{formatCompact(t).replace("Rs. ", "")}</span>
              <span className={clsx("h-px flex-1", t === 0 ? "bg-neutral-300" : "bg-line/70")} />
            </div>
          ))}
          <div className="absolute inset-y-0 left-12 right-0 flex items-end gap-[2px]">
            {data.map((d, i) => {
              const total = d.online + d.pos;
              return (
                <div
                  key={d.date}
                  tabIndex={0}
                  role="img"
                  aria-label={`${formatDate(d.date)}: ${formatPrice(total)}`}
                  className="group relative flex h-full flex-1 flex-col justify-end outline-none"
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                >
                  <div className={clsx("mx-auto flex w-full max-w-[22px] flex-col gap-[2px] transition-opacity", hover !== null && hover !== i && "opacity-45")} style={{ height: `${(total / max) * 100}%` }}>
                    {d.pos > 0 && <div className="rounded-t-[4px]" style={{ flexGrow: d.pos, background: SERIES.pos, minHeight: 2 }} />}
                    {d.online > 0 && <div className={clsx(d.pos === 0 && "rounded-t-[4px]")} style={{ flexGrow: d.online, background: SERIES.online, minHeight: 2 }} />}
                  </div>
                  {i % labelEvery === 0 && (
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] text-muted">{formatDate(d.date)}</span>
                  )}
                  {hover === i && (
                    <div className={clsx("pointer-events-none absolute bottom-[calc(100%+8px)] z-10 w-44 rounded-xl bg-ink p-3 text-xs text-white shadow-xl", i > data.length * 0.6 ? "right-0" : "left-0")}
                      style={{ bottom: `calc(${(total / max) * 100}% + 10px)` }}>
                      <p className="text-white/60">{formatDate(d.date)}</p>
                      <p className="mt-1 text-sm font-bold">{formatPrice(total)}</p>
                      <p className="mt-2 flex items-center justify-between"><span className="flex items-center gap-1.5 text-white/70"><span className="h-0.5 w-3" style={{ background: SERIES.online }} />Online</span><span className="tabular-nums">{formatPrice(d.online)}</span></p>
                      <p className="mt-1 flex items-center justify-between"><span className="flex items-center gap-1.5 text-white/70"><span className="h-0.5 w-3" style={{ background: SERIES.pos }} />POS</span><span className="tabular-nums">{formatPrice(d.pos)}</span></p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!asTable && <div className="h-6" />}
    </div>
  );
}

/** Online vs POS share: one segmented bar, both values labelled (never color alone). */
export function ChannelSplit({ online, pos }: { online: number; pos: number }) {
  const total = online + pos || 1;
  const rows = [
    { key: "online" as const, label: "Online store", value: online },
    { key: "pos" as const, label: "POS (in-store)", value: pos },
  ];
  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-full">
        {rows.map((r) => (
          <div key={r.key} style={{ width: `${(r.value / total) * 100}%`, background: SERIES[r.key] }} title={`${r.label}: ${formatPrice(r.value)}`} />
        ))}
      </div>
      <ul className="mt-5 space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES[r.key] }} />{r.label}</span>
            <span className="tabular-nums"><strong>{formatPrice(r.value)}</strong> <span className="text-muted">· {Math.round((r.value / total) * 100)}%</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Revenue per category: single-hue horizontal bars with direct value labels. */
export function CategoryBars({ data }: { data: { category: string; revenue: number }[] }) {
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const title = (slug: string) => categories.find((c) => c.slug === slug)?.title ?? slug;
  return (
    <ul className="space-y-3.5">
      {data.map((d) => (
        <li key={d.category} title={`${title(d.category)}: ${formatPrice(d.revenue)}`}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span>{title(d.category)}</span>
            <span className="font-semibold tabular-nums">{formatCompact(d.revenue)}</span>
          </div>
          <div className="h-2 rounded-full bg-surface">
            <div className="h-full rounded-full" style={{ width: `${(d.revenue / max) * 100}%`, background: SERIES.online }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
