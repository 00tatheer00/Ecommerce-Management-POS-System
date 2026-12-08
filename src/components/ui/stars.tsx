import { Star } from "lucide-react";

export function Stars({ rating, count, size = 14, compact = false }: { rating: number; count?: number; size?: number; compact?: boolean }) {
  if (compact) {
    return (
      <span className="flex items-center gap-1 text-xs font-semibold" aria-label={`Rated ${rating} out of 5`}>
        <Star width={size} height={size} className="fill-amber-400 text-amber-400" />
        {rating.toFixed(1)}
        {count !== undefined && <span className="font-normal text-muted">({count})</span>}
      </span>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-neutral-200 text-neutral-200"}
          />
        ))}
      </div>
      {count !== undefined && <span className="text-sm text-muted">{rating.toFixed(1)} ({count} reviews)</span>}
    </div>
  );
}
