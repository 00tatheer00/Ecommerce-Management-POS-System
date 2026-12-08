"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link2, Loader2, Star, Upload, X } from "lucide-react";
import clsx from "clsx";
import { importImageFromUrl, uploadProductImage } from "@/app/admin/upload";

/** Shrinks big photos in the browser (max 1600px, WebP) so uploads are quick. */
async function prepare(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

export function ImageUploader({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  // Uploads finish one by one; keep the latest list so none get lost.
  const latest = useRef(images);
  useEffect(() => {
    latest.current = images;
  }, [images]);
  const add = (src: string) => {
    latest.current = [...latest.current.filter((i) => i !== src), src];
    onChange(latest.current);
  };

  const uploadFiles = async (files: FileList | File[]) => {
    setError(null);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      setBusy((n) => n + 1);
      const data = new FormData();
      data.set("file", await prepare(file));
      const result = await uploadProductImage(data);
      setBusy((n) => n - 1);
      if ("error" in result) setError(result.error);
      else add(result.url);
    }
  };

  const addUrl = async () => {
    const value = url.trim();
    if (!value) return;
    setError(null);
    if (value.startsWith("/")) {
      add(value);
      setUrl("");
      return;
    }
    setBusy((n) => n + 1);
    const result = await importImageFromUrl(value);
    setBusy((n) => n - 1);
    if ("error" in result) return setError(result.error);
    add(result.url);
    setUrl("");
  };

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files); }}
        className={clsx("rounded-2xl border-2 border-dashed p-6 text-center transition", dragging ? "border-accent bg-accent/5" : "border-line")}
      >
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) uploadFiles(e.target.files); e.target.value = ""; }} />
        <button type="button" onClick={() => input.current?.click()} className="btn btn-dark h-11 px-6 text-sm">
          <Upload className="h-4 w-4" /> Upload images
        </button>
        <p className="mt-2 text-xs text-muted">or drag & drop photos here · JPG, PNG, WebP up to 5 MB · first image is the cover</p>
      </div>

      {(images.length > 0 || busy > 0) && (
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <li key={src} className={clsx("group relative aspect-square rounded-xl bg-surface", i === 0 && "ring-2 ring-ink")}>
              <Image src={src} alt="" fill sizes="120px" className="object-contain p-2" />
              {i === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">Cover</span>
              ) : (
                <button type="button" onClick={() => onChange([src, ...images.filter((x) => x !== src)])} className="absolute bottom-1.5 left-1.5 hidden items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold shadow group-hover:flex">
                  <Star className="h-3 w-3" /> Make cover
                </button>
              )}
              <button type="button" onClick={() => onChange(images.filter((x) => x !== src))} className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white shadow" aria-label="Remove image">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
          {Array.from({ length: busy }, (_, i) => (
            <li key={`busy-${i}`} className="grid aspect-square place-items-center rounded-xl bg-surface text-muted"><Loader2 className="h-6 w-6 animate-spin" /></li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="field h-10 pl-9 text-sm"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
            placeholder="Or paste an image address (https://…/photo.jpg)"
            aria-label="Image address"
          />
        </div>
        <button type="button" disabled={busy > 0} className="btn btn-outline h-10 px-4 text-sm" onClick={addUrl}>Add from URL</button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
