"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ErrorNote,
  Field,
  Section,
  assertOk,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  slugify,
  textareaClass,
} from "@/components/admin/form-ui";
import { ImageField } from "@/components/admin/image-field";

export interface AreaFormValues {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  image: string;
}

function newDraftId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}`;
}

export function AreaForm({ area }: { area?: AreaFormValues }) {
  const router = useRouter();
  const isEdit = Boolean(area);
  const [name, setName] = useState(area?.name ?? "");
  const [slug, setSlug] = useState(area?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [tagline, setTagline] = useState(area?.tagline ?? "");
  const [description, setDescription] = useState(area?.description ?? "");
  const [highlights, setHighlights] = useState(area?.highlights.join("\n") ?? "");
  const [image, setImage] = useState(area?.image ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadFolder] = useState(() => `areas/${area?.id ?? newDraftId()}`);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/admin/areas/${area?.id}` : "/api/admin/areas", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          tagline: tagline.trim(),
          description: description.trim(),
          highlights: highlights
            .split("\n")
            .map((h) => h.trim())
            .filter(Boolean),
          image: image.trim(),
        }),
      });
      await assertOk(res, "Failed to save area");
      if (isEdit) {
        setSaved(true);
        router.refresh();
      } else {
        router.push("/admin/areas");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save area");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setSaved(false)}
      className="space-y-4"
    >
      <Section title="Area">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input
              required
              className={inputClass}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="Slug">
            <input
              required
              className={inputClass}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
            />
          </Field>
          <Field label="Tagline" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Description">
          <textarea
            required
            rows={5}
            className={textareaClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field label="Highlights (one per line)">
          <textarea
            rows={4}
            className={textareaClass}
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Image">
        <ImageField
          value={image}
          onChange={setImage}
          folder={uploadFolder}
          onError={setError}
        />
      </Section>

      <ErrorNote message={error} />
      {saved ? (
        <p role="status" className="rounded-md bg-accent-light px-3 py-2 text-sm text-accent">
          Saved.
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <button type="submit" disabled={saving} className={primaryButtonClass}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create area"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/areas")}
          className={secondaryButtonClass}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
