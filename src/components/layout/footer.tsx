import Link from "next/link";
import { Banknote, Mail, MapPin, Phone } from "lucide-react";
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
    <footer className="mt-24 bg-ink text-white/80">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <div className="space-y-5">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-white/60">
            Genuine gadgets, official warranty and fast delivery across Pakistan. Shop online or visit our store.
          </p>
          <ul className="space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Main Boulevard, Lahore</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> 0300 0000000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> hello@voltix.example</li>
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">Shop</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="footer-link">{c.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">Help</h3>
          <ul className="space-y-2.5 text-sm">
            {help.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="footer-link">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">Subscribe to our emails</h3>
          <p className="mb-4 text-sm text-white/60">Be the first to know about new drops and exclusive offers.</p>
          <NewsletterForm dark />
          <div className="mt-6 flex gap-4">
            {[
              { Icon: InstagramIcon, label: "Instagram" },
              { Icon: FacebookIcon, label: "Facebook" },
              { Icon: YoutubeIcon, label: "YouTube" },
              { Icon: TiktokIcon, label: "TikTok" },
            ].map(({ Icon, label }) => (
              <a key={label} href="#" aria-label={label} className="text-white/70 hover:text-white">
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 text-xs text-white/50 md:flex-row">
          <p>© 2026 Voltix. A practice project, not a real store.</p>
          <p className="flex items-center gap-2">
            <Banknote className="h-4 w-4" /> Cash on Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
