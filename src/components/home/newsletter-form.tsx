"use client";

import { useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import clsx from "clsx";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className={clsx("flex items-center gap-2 text-sm", dark ? "text-white" : "text-ink")}>
        <CircleCheck className="h-5 w-5 text-emerald-500" /> Thanks for subscribing!
      </p>
    );
  }

  return (
    <form
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true); // Saved to Supabase in the next phase.
      }}
    >
      <input
        type="email"
        required
        placeholder="Email address"
        aria-label="Email address"
        className={clsx(
          "h-12 w-full rounded-full border pl-5 pr-14 text-sm outline-none transition",
          dark
            ? "border-white/25 bg-transparent text-white placeholder:text-white/50 focus:border-white"
            : "border-neutral-300 bg-white focus:border-ink",
        )}
      />
      <button
        type="submit"
        aria-label="Subscribe"
        className={clsx(
          "absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full",
          dark ? "bg-white text-ink" : "bg-ink text-white",
        )}
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
