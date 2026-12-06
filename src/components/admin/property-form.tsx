"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  allAmenities,
  allListingStatuses,
  allPropertyTypes,
  type Amenity,
  type Area,
  type ListingStatus,
  type Property,
  type PropertyType,
} from "@/types/listing";

interface PropertyFormProps {
  /** Existing property when editing; omit to create. */
  property?: Property;
  /** Area id of the existing property (not part of the public Property type). */
  areaId?: string;
}

interface FormState {
  slug: string;
  name: string;
  tagline: string;
  location: string;
  address: string;
  type: PropertyType;
  status: ListingStatus;
  description: string;
  about: string;
  bedrooms: string;
  bathrooms: string;
  areaSqFt: string;
  price: string;
  priceLabel: string;
  amenities: Amenity[];
  highlights: string;
  featured: boolean;
  published: boolean;
  mapUrl: string;
  mapLat: string;
  mapLng: string;
  areaId: string;
  images: string[];
}

interface ApiError {
  error?: string;
  details?: { fieldErrors?: Record<string, string[] | undefined> };
}

function initialState(property: Property | undefined, areaId: string): FormState {
  return {
    slug: property?.slug ?? "",
    name: property?.name ?? "",
    tagline: property?.tagline ?? "",
    location: property?.location ?? "",
    address: property?.address ?? "",
    type: property?.type ?? allPropertyTypes[0],
    status: property?.status ?? allListingStatuses[0],
    description: property?.description ?? "",
    about: property?.about ?? "",
    bedrooms: String(property?.bedrooms ?? 0),
    bathrooms: String(property?.bathrooms ?? 0),
    areaSqFt: property ? String(property.areaSqFt) : "",
    price: property ? String(property.price) : "",
    priceLabel: property?.priceLabel ?? "",
    amenities: property?.amenities ?? [],
    highlights: property?.highlights.join("\n") ?? "",
    featured: property?.featured ?? false,
    published: property?.published ?? true,
    mapUrl: property?.mapUrl ?? "",
    mapLat: property?.mapLat != null ? String(property.mapLat) : "",
    mapLng: property?.mapLng != null ? String(property.mapLng) : "",
    areaId,
    images: property?.images ?? [],
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const inputClass =
  "h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";
const textareaClass =
  "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block space-y-1 ${className ?? ""}`}>
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function newDraftId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}`;
}

async function deleteStorageUrl(url: string) {
  if (!url) return;
  await fetch("/api/admin/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => null);
}

export function PropertyForm({ property, areaId = "" }: PropertyFormProps) {
  const router = useRouter();
  const isEdit = Boolean(property);
  const [form, setForm] = useState<FormState>(() => initialState(property, areaId));
  const [areas, setAreas] = useState<Area[]>([]);
  const [areasError, setAreasError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadFolder] = useState(
    () => `properties/${property?.id ?? newDraftId()}`,
  );

  useEffect(() => {
    let cancelled = false;
    async function loadAreas() {
      try {
        const res = await fetch("/api/admin/areas");
        const data = (await res.json()) as { areas?: Area[] } & ApiError;
        if (!res.ok) throw new Error(data.error ?? "Failed to load areas");
        if (cancelled) return;
        const list = data.areas ?? [];
        setAreas(list);
        setForm((prev) =>
          prev.areaId || list.length === 0 ? prev : { ...prev, areaId: list[0].id ?? "" },
        );
      } catch (err) {
        if (!cancelled) {
          setAreasError(err instanceof Error ? err.message : "Failed to load areas");
        }
      }
    }
    void loadAreas();
    return () => {
      cancelled = true;
    };
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function toggleAmenity(amenity: Amenity) {
    update(
      "amenities",
      form.amenities.includes(amenity)
        ? form.amenities.filter((a) => a !== amenity)
        : [...form.amenities, amenity],
    );
  }

  function setImage(index: number, url: string) {
    update(
      "images",
      form.images.map((img, i) => (i === index ? url : img)),
    );
  }

  function removeImage(index: number) {
    const removed = form.images[index];
    update(
      "images",
      form.images.filter((_, i) => i !== index),
    );
    if (removed) void deleteStorageUrl(removed);
  }

  function moveToCover(index: number) {
    if (index === 0) return;
    const next = [...form.images];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    update("images", next);
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", uploadFolder);
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = (await res.json()) as { url?: string } & ApiError;
        if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
        urls.push(data.url);
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      setSaved(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (!form.areaId) {
      setError("Select an area.");
      return;
    }

    const payload = {
      slug: form.slug.trim(),
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      location: form.location.trim(),
      address: form.address.trim(),
      type: form.type,
      status: form.status,
      description: form.description.trim(),
      about: form.about.trim(),
      bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      areaSqFt: Number(form.areaSqFt) || 0,
      price: Number(form.price) || 0,
      priceLabel: form.priceLabel.trim(),
      amenities: form.amenities,
      highlights: form.highlights
        .split("\n")
        .map((h) => h.trim())
        .filter(Boolean),
      featured: form.featured,
      published: form.published,
      mapUrl: form.mapUrl.trim(),
      mapLat: form.mapLat.trim() ? Number(form.mapLat) : null,
      mapLng: form.mapLng.trim() ? Number(form.mapLng) : null,
      areaId: form.areaId,
      images: form.images
        .map((url) => url.trim())
        .filter(Boolean)
        .map((url, index) => ({ url, isCover: index === 0 })),
    };

    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/admin/properties/${property?.id}` : "/api/admin/properties",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json().catch(() => ({}))) as ApiError;
      if (!res.ok) {
        const fields = Object.keys(data.details?.fieldErrors ?? {});
        throw new Error(
          fields.length
            ? `${data.error ?? "Invalid property"}: check ${fields.join(", ")}`
            : (data.error ?? "Failed to save property"),
        );
      }
      if (isEdit) {
        setSaved(true);
        router.refresh();
      } else {
        router.push("/admin/properties");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save property");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Section title="Basics">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input
              required
              className={inputClass}
              value={form.name}
              onChange={(e) => {
                update("name", e.target.value);
                if (!slugTouched) update("slug", slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="Slug">
            <input
              required
              className={inputClass}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                update("slug", e.target.value);
              }}
            />
          </Field>
          <Field label="Tagline" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={form.tagline}
              onChange={(e) => update("tagline", e.target.value)}
            />
          </Field>
          <Field label="Type">
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => update("type", e.target.value as PropertyType)}
            >
              {allPropertyTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => update("status", e.target.value as ListingStatus)}
            >
              {allListingStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => update("published", e.target.checked)}
            />
            Published
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => update("featured", e.target.checked)}
            />
            Featured
          </label>
        </div>
      </Section>

      <Section title="Location">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Area">
            <select
              required
              className={inputClass}
              value={form.areaId}
              onChange={(e) => update("areaId", e.target.value)}
            >
              {areas.length === 0 ? <option value="">Loading…</option> : null}
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {areasError ? <span className="text-xs text-error">{areasError}</span> : null}
          </Field>
          <Field label="Location (display)">
            <input
              required
              className={inputClass}
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
            />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </Field>
          <Field label="Map URL" className="sm:col-span-2">
            <input
              type="url"
              className={inputClass}
              placeholder="https://maps.google.com/…"
              value={form.mapUrl}
              onChange={(e) => update("mapUrl", e.target.value)}
            />
          </Field>
          <Field label="Latitude">
            <input
              type="number"
              step="any"
              className={inputClass}
              placeholder="24.5854"
              value={form.mapLat}
              onChange={(e) => update("mapLat", e.target.value)}
            />
          </Field>
          <Field label="Longitude">
            <input
              type="number"
              step="any"
              className={inputClass}
              placeholder="73.7125"
              value={form.mapLng}
              onChange={(e) => update("mapLng", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Details">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Bedrooms">
            <input
              type="number"
              min={0}
              required
              className={inputClass}
              value={form.bedrooms}
              onChange={(e) => update("bedrooms", e.target.value)}
            />
          </Field>
          <Field label="Bathrooms">
            <input
              type="number"
              min={0}
              required
              className={inputClass}
              value={form.bathrooms}
              onChange={(e) => update("bathrooms", e.target.value)}
            />
          </Field>
          <Field label="Area (sq ft)">
            <input
              type="number"
              min={1}
              required
              className={inputClass}
              value={form.areaSqFt}
              onChange={(e) => update("areaSqFt", e.target.value)}
            />
          </Field>
          <Field label="Price (₹)">
            <input
              type="number"
              min={0}
              required
              className={inputClass}
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
            />
          </Field>
          <Field label="Price label" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              placeholder="₹1.85 Cr or ₹45,000 / month"
              value={form.priceLabel}
              onChange={(e) => update("priceLabel", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Description (short)">
          <textarea
            required
            rows={3}
            className={textareaClass}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </Field>
        <Field label="About (long)">
          <textarea
            required
            rows={6}
            className={textareaClass}
            value={form.about}
            onChange={(e) => update("about", e.target.value)}
          />
        </Field>
        <Field label="Highlights (one per line)">
          <textarea
            rows={4}
            className={textareaClass}
            value={form.highlights}
            onChange={(e) => update("highlights", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Amenities">
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {allAmenities.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.amenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
              />
              {amenity}
            </label>
          ))}
        </div>
      </Section>

      <Section title="Images">
        <p className="text-xs text-muted">
          The first image is used as the cover. Upload files (auto-compressed) or paste URLs.
        </p>
        <ul className="space-y-2">
          {form.images.map((url, index) => (
            <li key={index} className="flex items-center gap-2">
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt=""
                  className="h-9 w-12 shrink-0 rounded border border-border object-cover"
                />
              ) : (
                <span className="h-9 w-12 shrink-0 rounded border border-dashed border-border" />
              )}
              <input
                type="url"
                className={inputClass}
                placeholder="https://…"
                value={url}
                onChange={(e) => setImage(index, e.target.value)}
              />
              <button
                type="button"
                onClick={() => moveToCover(index)}
                disabled={index === 0}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-accent hover:bg-accent-light disabled:text-muted-foreground disabled:hover:bg-transparent"
              >
                {index === 0 ? "Cover" : "Make cover"}
              </button>
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-error hover:bg-error/10"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => update("images", [...form.images, ""])}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent-light"
          >
            Add URL
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={(e) => void handleUpload(e.target.files)}
            className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-surface file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
          {uploading ? (
            <span className="text-xs text-muted">Compressing & uploading…</span>
          ) : null}
        </div>
      </Section>

      {error ? (
        <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="rounded-md bg-accent-light px-3 py-2 text-sm text-accent">
          Saved.
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-md bg-accent px-5 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create property"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/properties")}
          className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent-light"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
