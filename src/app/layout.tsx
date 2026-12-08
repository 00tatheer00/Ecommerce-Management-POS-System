import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ServiceWorker } from "@/components/pwa/pwa";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Voltix | Electronics & Gadgets Store",
    template: "%s | Voltix",
  },
  description: "Smartphones, audio, wearables, laptops and accessories with official warranty and Cash on Delivery.",
  applicationName: "Voltix",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/store.svg", type: "image/svg+xml" }, { url: "/icons/store-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/store-apple-180.png",
  },
  appleWebApp: { capable: true, title: "Voltix", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0c10",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
