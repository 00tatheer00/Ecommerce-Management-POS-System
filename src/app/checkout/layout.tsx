import { Logo } from "@/components/layout/logo";
import { Lock } from "lucide-react";

// Checkout gets its own distraction-free layout (no menu, no footer), like hosted store checkouts.
export default function CheckoutLayout({ children }: LayoutProps<"/checkout">) {
  return (
    <>
      <header className="border-b border-neutral-200">
        <div className="container-page flex h-20 items-center justify-between">
          <Logo />
          <span className="flex items-center gap-2 text-sm text-neutral-500">
            <Lock className="h-4 w-4" /> Secure checkout
          </span>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </>
  );
}
