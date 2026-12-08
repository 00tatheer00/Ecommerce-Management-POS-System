"use client";

import { useState, useTransition } from "react";
import { useAdmin } from "./admin-data";
import type { StoreSettings } from "@/lib/admin/types";
import { Card, CardHeader, PageHeader } from "./ui";

export function SettingsForm() {
  const stored = useAdmin((s) => s.settings);
  // Start a fresh form whenever the saved values change.
  return <SettingsFields key={JSON.stringify(stored)} stored={stored} />;
}

function SettingsFields({ stored }: { stored: StoreSettings }) {
  const save = useAdmin((s) => s.saveSettings);
  const [form, setForm] = useState<StoreSettings>(stored);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startSaving(async () => {
          const result = await save(form);
          if (result.error) setError(result.error);
          else setSaved(true);
        });
      }}
    >
      <PageHeader
        title="Settings"
        subtitle="Store details, delivery fees and stock alerts."
        actions={
          <>
            {saved && <span className="self-center text-sm font-semibold text-emerald-700">Saved ✓</span>}
            {error && <span role="alert" className="self-center text-sm font-semibold text-red-700">{error}</span>}
            <button type="submit" disabled={saving} className="btn btn-dark h-10 px-5 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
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
          <CardHeader title="Receipt & tax (FBR)" subtitle="Printed on 80mm POS receipts. Prices are treated as tax-inclusive." />
          <div className="grid gap-4 p-5 sm:grid-cols-2 md:p-6">
            {field("ntn", "NTN")}
            {field("strn", "STRN (sales tax reg. no.)")}
            {field("posId", "FBR POS ID")}
            {field("taxRate", "Sales tax %", "number")}
            <div className="sm:col-span-2">{field("receiptFooter", "Receipt footer message")}</div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Inventory alerts" />
          <div className="grid gap-4 p-5 sm:grid-cols-3 md:p-6">{field("lowStockThreshold", "Low stock at or below", "number")}</div>
        </Card>
      </div>
    </form>
  );
}
