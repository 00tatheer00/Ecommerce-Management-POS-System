import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DatabaseZap } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminDataProvider } from "@/components/admin/admin-data";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin/auth";
import { loadAdminData } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Voltix" },
  robots: { index: false },
  // Admin and POS install together as one staff app.
  manifest: "/pos.webmanifest",
  icons: { icon: "/icons/pos-192.png", apple: "/icons/pos-apple-180.png" },
  appleWebApp: { capable: true, title: "Voltix POS", statusBarStyle: "black-translucent" },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminShell><div className="h-96 animate-pulse rounded-[20px] bg-white" /></AdminShell>}>
      <AdminData>{children}</AdminData>
    </Suspense>
  );
}

// Reads the database fresh on every request; Server Actions call refresh() to re-run this after a change.
async function AdminData({ children }: { children: React.ReactNode }) {
  // Next phase: this checks the Supabase session and lets in only admin/staff roles.
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token !== (await adminToken())) redirect("/admin/login");

  const data = await loadAdminData();
  return (
    <AdminDataProvider data={data}>
      <AdminShell>
        {data.dbError && (
          <div role="alert" className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Database not connected</p>
              <p className="mt-0.5">{data.dbError}</p>
            </div>
          </div>
        )}
        {children}
      </AdminShell>
    </AdminDataProvider>
  );
}
