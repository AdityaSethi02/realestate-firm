"use client";

import { useRef, useState } from "react";
import { inputClass } from "@/components/admin/form-ui";

interface ImageFieldProps {
  value: string;
  onChange: (url: string) => void;
  /** Storage folder prefix, e.g. areas/xyz or journal/abc */
  folder: string;
  onError?: (message: string) => void;
}

async function deleteStorageUrl(url: string) {
  if (!url) return;
  await fetch("/api/admin/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => null);
}

export function ImageField({ value, onChange, folder, onError }: ImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      if (value) body.append("replaceUrl", value);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
      onChange(data.url);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleClear() {
    const previous = value;
    onChange("");
    if (previous) await deleteStorageUrl(previous);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="h-9 w-12 shrink-0 rounded border border-border object-cover"
          />
        ) : (
          <span className="h-9 w-12 shrink-0 rounded border border-dashed border-border" />
        )}
        <input
          required
          className={inputClass}
          placeholder="https://… or upload a file"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => void handleUpload(e.target.files)}
          className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-surface file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
        {value ? (
          <button
            type="button"
            className="text-xs text-muted underline-offset-2 hover:underline"
            onClick={() => void handleClear()}
            disabled={uploading}
          >
            Remove file
          </button>
        ) : null}
        {uploading ? <span className="text-xs text-muted">Compressing & uploading…</span> : null}
      </div>
    </div>
  );
}
