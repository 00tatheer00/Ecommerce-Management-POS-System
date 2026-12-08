import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Voltix home">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="9" className={light ? "fill-lime" : "fill-ink"} />
        <path d="M17.5 6 9 18h6l-1.5 8L22 14h-6l1.5-8z" className={light ? "fill-ink" : "fill-lime"} />
      </svg>
      <span className={`text-[22px] font-extrabold tracking-[-0.04em] ${light ? "text-white" : "text-ink"}`}>voltix</span>
    </Link>
  );
}
