"use client";

import { Minus, Plus } from "lucide-react";
import clsx from "clsx";

export function Quantity({
  value,
  onChange,
  max,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  max: number;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div className={clsx("inline-flex items-center rounded-full border border-line bg-white", h)}>
      <button
        type="button"
        className={clsx("grid place-items-center text-neutral-600 hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1 && size === "md"}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className={clsx("text-center text-sm tabular-nums", size === "sm" ? "w-6" : "w-8")} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={clsx("grid place-items-center text-neutral-600 hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
