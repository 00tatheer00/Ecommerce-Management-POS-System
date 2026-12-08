import { Banknote, Headset, RotateCcw, ShieldCheck } from "lucide-react";

const items = [
  { Icon: Banknote, title: "Cash on Delivery", text: "Pay when your order arrives" },
  { Icon: ShieldCheck, title: "Official warranty", text: "100% genuine products" },
  { Icon: RotateCcw, title: "7-day returns", text: "Easy, hassle-free returns" },
  { Icon: Headset, title: "Real support", text: "Chat with us 7 days a week" },
];

export function TrustBar() {
  return (
    <section className="container-page mt-4">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4 rounded-[22px] bg-surface px-5 py-5 md:px-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white">
              <Icon className="h-6 w-6 text-accent" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-bold md:text-[15px]">{title}</p>
              <p className="text-xs text-muted md:text-[13px]">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
