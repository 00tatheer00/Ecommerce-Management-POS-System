import type { Product } from "@/lib/types";
import { Stars } from "@/components/ui/stars";

// Rating spread is approximated from the average until real reviews live in the database.
function distribution(rating: number) {
  const five = Math.round((rating - 3.5) * 50);
  const four = Math.round((100 - five) * 0.65);
  const three = Math.round((100 - five - four) * 0.6);
  const two = Math.round((100 - five - four - three) * 0.6);
  return [five, four, three, two, 100 - five - four - three - two];
}

export function ReviewsSummary({ product }: { product: Product }) {
  const dist = distribution(product.rating);
  return (
    <section id="reviews" className="mt-24 scroll-mt-28 border-t border-neutral-200 pt-16">
      <h2 className="section-title">Customer reviews</h2>
      <div className="mt-8 grid gap-10 md:grid-cols-[260px_1fr]">
        <div>
          <p className="text-5xl font-semibold">{product.rating.toFixed(1)}</p>
          <div className="mt-2"><Stars rating={product.rating} size={18} /></div>
          <p className="mt-2 text-sm text-neutral-500">Based on {product.reviewCount} reviews</p>
          <button type="button" className="btn btn-outline mt-6">Write a review</button>
        </div>
        <ul className="max-w-md space-y-2.5">
          {dist.map((pct, i) => (
            <li key={i} className="flex items-center gap-3 text-sm">
              <span className="w-12">{5 - i} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200">
                <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
              </span>
              <span className="w-10 text-right text-neutral-500">{pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
