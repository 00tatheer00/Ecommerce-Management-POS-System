import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { discountPercent } from "@/lib/format";
import { CardActions, WishlistButton } from "./card-actions";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock === 0;
  const [first, second] = product.images;

  return (
    <div className="group relative flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-surface">
        <Link href={`/products/${product.slug}`} aria-label={product.title} className="absolute inset-0">
          <Image
            src={first}
            alt={product.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`object-contain p-[12%] transition duration-500 ease-out group-hover:scale-[1.06] ${second ? "group-hover:opacity-0" : ""}`}
          />
          {second && (
            <Image
              src={second}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="object-contain p-[12%] opacity-0 transition duration-500 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <span className="badge bg-ink text-white">Sold out</span>
          ) : (
            <>
              {off > 0 && <span className="badge bg-sale text-white">-{off}%</span>}
              {product.tags.includes("new") && <span className="badge bg-lime text-ink">NEW</span>}
            </>
          )}
        </div>

        <WishlistButton productId={product.id} className="absolute right-3 top-3" />
        {!soldOut && <CardActions product={product} />}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{product.brand}</p>
          <Stars rating={product.rating} count={product.reviewCount} size={12} compact />
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-accent">
            {product.title}
          </Link>
        </h3>
        <Price price={product.price} compareAt={product.compareAtPrice} className="mt-auto pt-2.5" />
        {product.stock > 0 && product.stock <= 5 && (
          <p className="mt-1.5 text-xs font-medium text-sale">Only {product.stock} left</p>
        )}
      </div>
    </div>
  );
}
