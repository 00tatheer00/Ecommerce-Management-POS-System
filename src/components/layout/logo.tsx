import Link from "next/link";
import { Zap } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-1.5 text-xl font-bold tracking-tight" aria-label="Voltix home">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-white">
        <Zap className="h-4.5 w-4.5 fill-white" />
      </span>
      <span className={light ? "text-white" : "text-ink"}>
        voltix<span className="text-accent">.</span>
      </span>
    </Link>
  );
}
