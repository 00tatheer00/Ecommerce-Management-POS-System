import Link from "next/link";
import { Banknote, Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { categories } from "@/lib/data";
import { Logo } from "./logo";
import { FacebookIcon, InstagramIcon, TiktokIcon, YoutubeIcon } from "@/components/ui/social-icons";
import { NewsletterForm } from "@/components/home/newsletter-form";

const help = [
  { href: "/pages/contact", label: "Contact us" },
  { href: "/pages/about", label: "About Voltix" },
  { href: "/pages/contact#faq", label: "FAQs" },
  { href: "/pages/contact#shipping", label: "Shipping & delivery" },
  { href: "/pages/contact#returns", label: "Returns & warranty" },
];

export function Footer() {
  return (
    <footer className="mt-28 bg-ink text-white">
      <div className="container-page">
        <div className="grid gap-6 border-b border-white/10 py-14 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">
              Get <span className="text-lime">Rs. 500 off</span> your first order
            </h2>
            <p className="mt-2 text-white/60">New drops, restock alerts and members-only deals. No spam.</p>
          </div>
          <NewsletterForm dark />
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="space-y-6">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-white/60">
              Genuine gadgets, official warranty and fast delivery across Pakistan. Shop online or visit our store.
            </p>
            <div className="flex gap-2">
              {[
                { Icon: InstagramIcon, label: "Instagram" },
                { Icon: FacebookIcon, label: "Facebook" },
                { Icon: YoutubeIcon, label: "YouTube" },
                { Icon: TiktokIcon, label: "TikTok" },
              ].map(({ Icon, label }) => (
                <a key={label} href="#" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-lime hover:text-ink">
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Shop</h3>
            <ul className="space-y-3 text-sm">
              {categories.map((c) => (
                <li key={c.slug}><Link href={`/collections/${c.slug}`} className="footer-link">{c.title}</Link></li>
              ))}
              <li><Link href="/collections/sale" className="footer-link">Sale</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Help</h3>
            <ul className="space-y-3 text-sm">
              {help.map((l) => (
                <li key={l.label}><Link href={l.href} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Visit us</h3>
            <ul className="space-y-3.5 text-sm text-white/60">
              <li className="flex gap-3"><MapPin className="h-4 w-4 shrink-0 text-lime" /> Main Boulevard, Gulberg, Lahore</li>
              <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-lime" /> 0300 0000000</li>
              <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-lime" /> hello@voltix.example</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-xs text-white/50 md:flex-row">
          <p>© 2026 Voltix. A practice project, not a real store. · <Link href="/admin" className="hover:text-white">Admin</Link></p>
          <ul className="flex flex-wrap items-center justify-center gap-5">
            <li className="flex items-center gap-1.5"><Banknote className="h-4 w-4" /> Cash on Delivery</li>
            <li className="flex items-center gap-1.5"><Truck className="h-4 w-4" /> Nationwide delivery</li>
            <li className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Official warranty</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
