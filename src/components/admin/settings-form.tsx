"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useAdmin, useAdminHydrated } from "@/store/admin";
import type { StoreSettings } from "@/lib/admin/types";
import { Card, CardHeader, PageHeader } from "./ui";

export function SettingsForm() {
  const hydrated = useAdminHydrated();
  const stored = useAdmin((s) => s.settings);
  // Wait for saved values, and start a fresh form whenever they change (e.g. after a reset).
  if (!hydrated) return <div className="h-96 animate-pulse rounded-[20px] bg-white" />;
  return <SettingsFields key={JSON.stringify(stored)} stored={stored} />;
}

function SettingsFields({ stored }: { stored: StoreSettings }) {
  const save = useAdmin((s) => s.saveSettings);
  const reset = useAdmin((s) => s.reset);
  const [form, setForm] = useState<StoreSettings>(stored);
  const [saved, setSaved] = useState(false);

  const field = (key: keyof StoreSettings, label: string, type: "text" | "number" = "text") => (
    <label className="block text-sm">
      <span className="mb-1.5 block font-semibold">{label}</span>
      <input
        type={type}
        className="field"
        value={form[key]}
        onChange={(e) => { setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value }); setSaved(false); }}
      />
    </label>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(form); setSaved(true); }}>
      <PageHeader
        title="Settings"
        subtitle="Store details, delivery fees and stock alerts."
        actions={
          <>
            {saved && <span className="self-center text-sm font-semibold text-emerald-700">Saved ✓</span>}
            <button type="submit" className="btn btn-dark h-10 px-5 text-sm">Save changes</button>
          </>
        }
      />
      <div className="grid max-w-4xl gap-4">
        <Card>
          <CardHeader title="Store details" />
          <div className="grid gap-4 p-5 sm:grid-cols-2 md:p-6">
            {field("storeName", "Store name")}
            {field("phone", "Phone")}
            {field("email", "Email")}
            {field("address", "Address")}
          </div>
        </Card>
        <Card>
          <CardHeader title="Delivery" subtitle="Rupees" />
          <div className="grid gap-4 p-5 sm:grid-cols-3 md:p-6">
            {field("shippingFee", "Standard delivery fee", "number")}
            {field("expressFee", "Express delivery fee", "number")}
            {field("freeShippingThreshold", "Free delivery over", "number")}
          </div>
        </Card>
        <Card>
          <CardHeader title="Inventory alerts" />
          <div className="grid gap-4 p-5 sm:grid-cols-3 md:p-6">{field("lowStockThreshold", "Low stock at or below", "number")}</div>
        </Card>
        <Card>
          <CardHeader title="Demo data" subtitle="Admin changes are saved in this browser until Supabase is connected." />
          <div className="p-5 md:p-6">
            <button type="button" onClick={() => confirm("Reset all products, orders and settings to the sample data?") && reset()} className="btn btn-outline h-10 px-5 text-sm">
              <RotateCcw className="h-4 w-4" /> Reset sample data
            </button>
          </div>
        </Card>
      </div>
    </form>
  );
}
