"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin/auth";

const BUCKET = "product-images";
const MAX_BYTES = 5 * 1024 * 1024;
const types: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif", "image/gif": "gif" };

export type UploadResult = { url: string } | { error: string };

async function store(bytes: ArrayBuffer, contentType: string): Promise<UploadResult> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token !== (await adminToken())) return { error: "Not signed in as admin." };
  const ext = types[contentType];
  if (!ext) return { error: "Use a JPG, PNG, WebP, AVIF or GIF image." };
  if (bytes.byteLength > MAX_BYTES) return { error: "Image is larger than 5 MB." };

  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) return { error: "Supabase isn't configured." };

  const path = `products/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;
  const headers: Record<string, string> = { apikey: key, "Content-Type": contentType, "x-upsert": "false" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${path}`, { method: "POST", headers, body: bytes });
  if (!res.ok) {
    const text = await res.text();
    console.error("[upload] storage error", res.status, text);
    if (/bucket not found/i.test(text)) return { error: "The product-images bucket is missing. Run supabase/migrations/0003_pos.sql." };
    return { error: "Upload failed. Please try again." };
  }
  return { url: `${base}/storage/v1/object/public/${BUCKET}/${path}` };
}

/** Uploads a photo chosen on the admin's device. */
export async function uploadProductImage(formData: FormData): Promise<UploadResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "No file selected." };
  return store(await file.arrayBuffer(), file.type);
}

/** Copies an image from another website into our storage, so it keeps working if that site changes. */
export async function importImageFromUrl(url: string): Promise<UploadResult> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { error: "That isn't a valid image address." };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return { error: "Use an http(s) image address." };
  if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(parsed.hostname)) return { error: "That address isn't allowed." };
  try {
    const res = await fetch(parsed, { headers: { "User-Agent": "Mozilla/5.0 (product image import)", Accept: "image/*" }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return { error: `The website returned ${res.status}. Download the image and use Upload instead.` };
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!types[type]) return { error: "That address isn't a direct link to an image. Right-click the image → Copy image address." };
    return store(await res.arrayBuffer(), type);
  } catch {
    return { error: "Couldn't download that image. Download it and use Upload instead." };
  }
}
