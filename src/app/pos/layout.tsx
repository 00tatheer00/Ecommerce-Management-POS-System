import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "POS",
  robots: { index: false },
  manifest: "/pos.webmanifest",
  icons: { icon: "/icons/pos-192.png", apple: "/icons/pos-apple-180.png" },
  appleWebApp: { capable: true, title: "Voltix POS", statusBarStyle: "black-translucent" },
};

export default function PosLayout({ children }: LayoutProps<"/pos">) {
  return <div className="h-dvh overflow-hidden bg-[#f1f1ee]">{children}</div>;
}
