import type { Metadata } from "next";

export const metadata: Metadata = { title: "POS", robots: { index: false } };

export default function PosLayout({ children }: LayoutProps<"/pos">) {
  return <div className="h-dvh overflow-hidden bg-[#f1f1ee]">{children}</div>;
}
