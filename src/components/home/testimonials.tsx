import { Quote } from "lucide-react";
import { Stars } from "@/components/ui/stars";
import { SectionHeader } from "./section-header";

const reviews = [
  { name: "Ayesha K.", city: "Karachi", product: "AirPods Max", text: "Delivered in two days and I paid cash at the door. Genuine box, sealed. The noise cancelling is unreal on my commute." },
  { name: "Hamza R.", city: "Lahore", product: "iPhone 13 Pro", text: "Warranty card included and the team called to confirm before dispatch. Best price I found anywhere in the city." },
  { name: "Sana M.", city: "Islamabad", product: "Galaxy Tab S8+", text: "Smooth ordering, quick delivery and great packaging. Support answered all my questions on WhatsApp. Will order again." },
];

export function Testimonials() {
  return (
    <section className="container-page mt-24 md:mt-32">
      <SectionHeader title="Loved by 25,000+ customers" subtitle="4.8 average from verified buyers across Pakistan." />
      <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
        {reviews.map((r, i) => (
          <li key={r.name} className={`flex flex-col rounded-[28px] p-8 ${i === 1 ? "bg-accent text-white" : "bg-surface"}`}>
            <div className="flex items-center justify-between">
              <Stars rating={5} />
              <Quote className={`h-8 w-8 ${i === 1 ? "text-white/30" : "text-ink/10"}`} />
            </div>
            <p className="mt-6 flex-1 text-[17px] font-medium leading-relaxed">&ldquo;{r.text}&rdquo;</p>
            <div className="mt-8 flex items-center gap-3">
              <span className={`grid h-11 w-11 place-items-center rounded-full font-bold ${i === 1 ? "bg-white text-accent" : "bg-ink text-white"}`}>{r.name[0]}</span>
              <div>
                <p className="text-sm font-bold">{r.name} <span className={`font-normal ${i === 1 ? "text-white/70" : "text-muted"}`}>· {r.city}</span></p>
                <p className={`text-xs ${i === 1 ? "text-white/70" : "text-muted"}`}>Verified buyer · {r.product}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
