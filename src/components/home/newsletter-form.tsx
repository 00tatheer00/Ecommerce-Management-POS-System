"use client";

import { useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import clsx from "clsx";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className={clsx("flex items-center gap-2 font-medium", dark ? "text-white" : "text-ink")}>
        <CircleCheck className="h-5 w-5 text-lime" /> You&apos;re in! Check your inbox for your code.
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
        placeholder="Enter your email"
        aria-label="Email address"
        className={clsx(
          "h-14 w-full rounded-full border pl-6 pr-36 text-[15px] outline-none transition",
          dark
            ? "border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:border-lime"
            : "border-line bg-white focus:border-ink",
        )}
      />
      <button
        type="submit"
        className={clsx(
          "absolute right-1.5 top-1.5 flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition",
          dark ? "bg-lime text-ink hover:bg-white" : "bg-ink text-white",
        )}
      >
        Subscribe <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
