import type { Metadata } from "next";
import { ChevronDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ui/contact-form";

export const metadata: Metadata = { title: "Contact us" };

const faqs = [
  { id: "shipping", q: "How long does delivery take?", a: "Orders are dispatched within 24 hours. Standard delivery takes 2–4 working days; express arrives the next working day in major cities." },
  { id: "cod", q: "How does Cash on Delivery work?", a: "Place your order online, and pay the rider in cash when it arrives. Our team calls to confirm your order before dispatch." },
  { id: "returns", q: "What is your return policy?", a: "Unused items in original packaging can be returned within 7 days. Faulty items are covered by a 1-year official warranty." },
  { id: "genuine", q: "Are your products genuine?", a: "Yes. Every product is sourced from official distributors and comes with a warranty card." },
];

export default function ContactPage() {
  return (
    <div className="container-page pt-16">
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Contact us</h1>
      <p className="mt-3 max-w-xl text-neutral-600">Questions about an order or a product? We usually reply within a few hours.</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <ContactForm />
        <ul className="space-y-6 rounded-2xl bg-neutral-50 p-8 text-sm">
          <li className="flex gap-4"><MapPin className="h-5 w-5 shrink-0 text-accent" /><span><strong className="block">Visit the store</strong>Main Boulevard, Lahore</span></li>
          <li className="flex gap-4"><Phone className="h-5 w-5 shrink-0 text-accent" /><span><strong className="block">Call or WhatsApp</strong>0300 0000000</span></li>
          <li className="flex gap-4"><Mail className="h-5 w-5 shrink-0 text-accent" /><span><strong className="block">Email</strong>hello@voltix.example</span></li>
          <li className="flex gap-4"><Clock className="h-5 w-5 shrink-0 text-accent" /><span><strong className="block">Hours</strong>Mon–Sat, 11am – 9pm</span></li>
        </ul>
      </div>

      <section id="faq" className="mt-24 max-w-3xl scroll-mt-28">
        <h2 className="section-title">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
          {faqs.map((f) => (
            <details key={f.id} id={f.id} className="group scroll-mt-28">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-6 text-neutral-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
