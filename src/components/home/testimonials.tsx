import { Stars } from "@/components/ui/stars";
import { SectionHeader } from "./section-header";

const reviews = [
  { name: "Ayesha K.", city: "Karachi", product: "Aura Max ANC Headphones", text: "Delivered in two days and paid cash at the door. The noise cancelling is unreal on my commute." },
  { name: "Hamza R.", city: "Lahore", product: "Nova X Pro Smartphone", text: "Genuine box, warranty card included. Customer support helped me set up everything over chat." },
  { name: "Sana M.", city: "Islamabad", product: "Pulse Watch S3", text: "Battery really does last over a week. Great price compared to other shops, will order again." },
];

export function Testimonials() {
  return (
    <section className="container-page mt-24">
      <SectionHeader title="Loved by 25,000+ customers" subtitle="Real reviews from verified buyers." />
      <ul className="grid gap-5 md:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.name} className="flex flex-col rounded-2xl bg-neutral-50 p-7">
            <Stars rating={5} />
            <p className="mt-4 flex-1 text-[15px] leading-relaxed">&ldquo;{r.text}&rdquo;</p>
            <div className="mt-6 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
                {r.name[0]}
              </span>
              <div>
                <p className="text-sm font-semibold">{r.name} <span className="font-normal text-neutral-500">· {r.city}</span></p>
                <p className="text-xs text-neutral-500">Bought {r.product}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
