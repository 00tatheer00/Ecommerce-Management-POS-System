import clsx from "clsx";
import { formatPrice } from "@/lib/format";

export function Price({
  price,
  compareAt,
  className,
  size = "md",
}: {
  price: number;
  compareAt?: number;
  className?: string;
  size?: "md" | "lg";
}) {
  const onSale = compareAt !== undefined && compareAt > price;
  return (
    <div className={clsx("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={clsx("font-semibold", size === "lg" ? "text-2xl" : "text-base", onSale && "text-sale")}>
        {onSale && <span className="sr-only">Sale price </span>}
        {formatPrice(price)}
      </span>
      {onSale && (
        <s className={clsx("text-neutral-500", size === "lg" ? "text-base" : "text-sm")}>
          <span className="sr-only">Regular price </span>
          {formatPrice(compareAt)}
        </s>
      )}
    </div>
  );
}
