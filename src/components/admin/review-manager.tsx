"use client";

import { useState } from "react";
import {
  ErrorNote,
  Field,
  StatusPill,
  assertOk,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/admin/form-ui";

export interface ReviewItem {
  id: string;
  guestName: string;
  role: string;
  rating: number;
  comment: string;
  /** ISO date string. */
  date: string;
  published: boolean;
  response: string | null;
  propertyName: string | null;
}

interface Draft {
  published: boolean;
  response: string;
}

function toDraft(item: ReviewItem): Draft {
  return { published: item.published, response: item.response ?? "" };
}

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5`} className="text-accent">
      {"★".repeat(rating)}
      <span className="text-border">{"★".repeat(Math.max(0, 5 - rating))}</span>
    </span>
  );
}

type Filter = "all" | "pending" | "published";

export function ReviewManager({
  initial,
  properties = [],
}: {
  initial: ReviewItem[];
  properties?: { id: string; name: string }[];
}) {
  const [items, setItems] = useState<ReviewItem[]>(initial);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(initial.map((i) => [i.id, toDraft(i)])),
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [role, setRole] = useState("Homebuyer");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [publishedNew, setPublishedNew] = useState(true);

  const visible = items.filter((i) =>
    filter === "all" ? true : filter === "published" ? i.published : !i.published,
  );

  async function createReview(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          role: role.trim(),
          rating: Number(rating),
          comment: comment.trim(),
          published: publishedNew,
          response: null,
          propertyId: propertyId || null,
        }),
      });
      await assertOk(res, "Failed to create review");
      const data = (await res.json()) as {
        review: {
          id: string;
          guestName: string;
          role: string;
          rating: number;
          comment: string;
          date: string;
          published: boolean;
          response: string | null;
          propertyId: string | null;
        };
      };
      const propName =
        properties.find((p) => p.id === data.review.propertyId)?.name ?? null;
      const item: ReviewItem = {
        id: data.review.id,
        guestName: data.review.guestName,
        role: data.review.role,
        rating: data.review.rating,
        comment: data.review.comment,
        date:
          typeof data.review.date === "string"
            ? data.review.date
            : new Date().toISOString(),
        published: data.review.published,
        response: data.review.response,
        propertyName: propName,
      };
      setItems((prev) => [item, ...prev]);
      setDrafts((prev) => ({ ...prev, [item.id]: toDraft(item) }));
      setGuestName("");
      setRole("Homebuyer");
      setRating("5");
      setComment("");
      setPropertyId("");
      setPublishedNew(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create review");
    } finally {
      setCreating(false);
    }
  }

  async function save(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          published: draft.published,
          response: draft.response.trim() || null,
        }),
      });
      await assertOk(res, "Failed to save review");
      const data = (await res.json()) as {
        review: { published: boolean; response: string | null };
      };
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? { ...i, published: data.review.published, response: data.review.response }
            : i,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: ReviewItem) {
    if (!window.confirm(`Delete review by "${item.guestName}"?`)) return;
    setError(null);
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/reviews/${item.id}`, { method: "DELETE" });
      await assertOk(res, "Failed to delete review");
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={createReview}
        className="space-y-3 rounded-lg border border-border bg-surface p-4"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Add review
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Guest name">
            <input
              required
              className={inputClass}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </Field>
          <Field label="Role / label">
            <input
              required
              className={inputClass}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Homebuyer, NRI investor…"
            />
          </Field>
          <Field label="Rating">
            <select
              className={inputClass}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
          </Field>
          <Field label="Property (optional)">
            <select
              className={inputClass}
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
            >
              <option value="">General testimonial</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Comment" className="sm:col-span-2">
            <textarea
              required
              rows={3}
              className={textareaClass}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={publishedNew}
              onChange={(e) => setPublishedNew(e.target.checked)}
            />
            Published
          </label>
          <button type="submit" disabled={creating} className={primaryButtonClass}>
            {creating ? "Adding…" : "Add review"}
          </button>
        </div>
      </form>

      <div className="flex gap-1">
        {(["all", "pending", "published"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={
              filter === f
                ? "rounded-md bg-accent px-3 py-1.5 text-sm font-medium capitalize text-accent-foreground"
                : "rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-medium capitalize text-muted hover:bg-accent-light"
            }
          >
            {f}
          </button>
        ))}
      </div>

      <ErrorNote message={error} />

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No reviews.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((item) => {
            const draft = drafts[item.id] ?? toDraft(item);
            const dirty =
              draft.published !== item.published ||
              draft.response.trim() !== (item.response ?? "");
            return (
              <li
                key={item.id}
                className="space-y-3 rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {item.guestName}{" "}
                      <span className="font-normal text-muted-foreground">· {item.role}</span>
                    </p>
                    <p className="text-xs text-muted">
                      <Stars rating={item.rating} /> ·{" "}
                      {new Date(item.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                      {item.propertyName ? ` · ${item.propertyName}` : ""}
                    </p>
                  </div>
                  <StatusPill on={item.published} onLabel="Published" offLabel="Pending" />
                </div>
                <p className="text-sm">{item.comment}</p>

                <Field label="Response (shown publicly under the review)">
                  <textarea
                    rows={2}
                    className={textareaClass}
                    value={draft.response}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [item.id]: { ...draft, response: e.target.value },
                      }))
                    }
                  />
                </Field>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.published}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [item.id]: { ...draft, published: e.target.checked },
                        }))
                      }
                    />
                    Published
                  </label>
                  <button
                    type="button"
                    disabled={busyId === item.id || !dirty}
                    onClick={() => void save(item.id)}
                    className={secondaryButtonClass}
                  >
                    {busyId === item.id ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void remove(item)}
                    className="rounded-md px-2 py-1 text-sm font-medium text-error hover:bg-error/10 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
