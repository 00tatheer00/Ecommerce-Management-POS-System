import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { StoreDataProvider } from "@/components/store-data";
import { getProducts } from "@/lib/catalog";
import { InstallBanner, OfflineBar } from "@/components/pwa/pwa";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();
  return (
    <StoreDataProvider products={products}>
      <OfflineBar message="You're offline. Showing pages saved on this device." className="sticky top-0 z-[60]" />
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <InstallBanner />
    </StoreDataProvider>
  );
}
