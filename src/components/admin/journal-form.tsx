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

export interface JournalFormValues {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  /** ISO date string. */
  date: string;
  readMinutes: number;
  category: string;
  image: string;
  published: boolean;
}

function newDraftId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}`;
}

export function JournalForm({ post }: { post?: JournalFormValues }) {
  const router = useRouter();
  const isEdit = Boolean(post);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body.join("\n\n") ?? "");
  const [date, setDate] = useState(
    (post?.date ?? new Date().toISOString()).slice(0, 10),
  );
  const [readMinutes, setReadMinutes] = useState(String(post?.readMinutes ?? 5));
  const [category, setCategory] = useState(post?.category ?? "");
  const [image, setImage] = useState(post?.image ?? "");
  const [published, setPublished] = useState(post?.published ?? true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadFolder] = useState(() => `journal/${post?.id ?? newDraftId()}`);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/admin/journal/${post?.id}` : "/api/admin/journal",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            slug: slug.trim(),
            excerpt: excerpt.trim(),
            body: body
              .split(/\n{2,}/)
              .map((p) => p.trim())
              .filter(Boolean),
            date,
            readMinutes: Number(readMinutes) || 1,
            category: category.trim(),
            image: image.trim(),
            published,
          }),
        },
      );
      await assertOk(res, "Failed to save post");
      if (isEdit) {
        setSaved(true);
        router.refresh();
      } else {
        router.push("/admin/journal");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save post");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setSaved(false)} className="space-y-4">
      <Section title="Post">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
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
          <Field label="Category">
            <input
              required
              className={inputClass}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </Field>
          <Field label="Date">
            <input
              type="date"
              required
              className={inputClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="Read time (minutes)">
            <input
              type="number"
              min={1}
              required
              className={inputClass}
              value={readMinutes}
              onChange={(e) => setReadMinutes(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Excerpt">
          <textarea
            required
            rows={2}
            className={textareaClass}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </Field>
        <Field label="Body (separate paragraphs with a blank line)">
          <textarea
            required
            rows={12}
            className={textareaClass}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published
        </label>
      </Section>

      <Section title="Cover image">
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
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create post"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/journal")}
          className={secondaryButtonClass}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
