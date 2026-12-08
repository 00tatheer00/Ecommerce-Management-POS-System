import { Banknote, Headset, RotateCcw, ShieldCheck } from "lucide-react";

const items = [
  { Icon: Banknote, title: "Cash on Delivery", text: "Pay when your order arrives" },
  { Icon: ShieldCheck, title: "Official warranty", text: "1 year on every gadget" },
  { Icon: RotateCcw, title: "7-day returns", text: "Easy, hassle-free returns" },
  { Icon: Headset, title: "Real support", text: "Chat with us 7 days a week" },
];

export function TrustBar() {
  return (
    <section className="container-page mt-10">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 lg:grid-cols-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4 bg-white px-5 py-5 md:px-7">
            <Icon className="h-7 w-7 shrink-0 text-accent" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-semibold md:text-[15px]">{title}</p>
              <p className="text-xs text-neutral-500 md:text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
