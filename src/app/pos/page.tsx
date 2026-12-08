import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin/auth";
import { db } from "@/lib/supabase/rest";
import { defaultSettings, toProduct, type ProductRow } from "@/lib/supabase/mappers";
import type { StoreSettings } from "@/lib/admin/types";
import { PosTerminal } from "@/components/pos/pos-terminal";

export default function PosPage() {
  return (
    <Suspense fallback={<div className="grid h-full place-items-center text-muted"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <PosData />
    </Suspense>
  );
}

const PKT = 5 * 3600000;
const startOfTodayInPakistan = () => new Date(Math.floor((Date.now() + PKT) / 86400000) * 86400000 - PKT).toISOString();

// Stock must be live at the till, so this reads the database on every request (no cache).
async function PosData() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token !== (await adminToken())) redirect("/admin/login?next=/pos");

  const startOfDay = startOfTodayInPakistan();
  let data;
  try {
    const [products, settings, today] = await Promise.all([
      db<ProductRow[]>("products?is_active=eq.true&order=title.asc"),
      db<{ data: StoreSettings }[]>("settings?id=eq.1"),
      db<{ total: number }[]>(`orders?select=total&channel=eq.pos&status=neq.cancelled&created_at=gte.${encodeURIComponent(startOfDay)}`),
    ]);
    data = {
      products: products.map(toProduct),
      settings: { ...defaultSettings, ...settings[0]?.data },
      today: { count: today.length, total: today.reduce((s, o) => s + o.total, 0) },
    };
  } catch (error) {
    data = { error: (error as Error).message };
  }
  if ("error" in data) {
    return <div className="grid h-full place-items-center p-8 text-center text-red-700">Couldn&apos;t load the POS: {data.error}</div>;
  }
  return <PosTerminal {...data} />;
}
