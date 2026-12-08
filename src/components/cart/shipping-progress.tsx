import { Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";

export function ShippingProgress({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
  const pct = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  return (
    <div>
      <p className="flex items-center gap-2 text-sm">
        <Truck className="h-4 w-4 text-accent" />
        {remaining > 0 ? (
          <span>
            You&apos;re <strong>{formatPrice(remaining)}</strong> away from free delivery
          </span>
        ) : (
          <span>
            You&apos;ve unlocked <strong>free delivery</strong>!
          </span>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-200">
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
