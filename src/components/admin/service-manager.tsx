"use client";

import { useState } from "react";
import {
  ErrorNote,
  Field,
  assertOk,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/admin/form-ui";

export interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  sortOrder: number;
  published: boolean;
}

interface Draft {
  title: string;
  desc: string;
  published: boolean;
}

function toDraft(item: ServiceItem): Draft {
  return { title: item.title, desc: item.desc, published: item.published };
}

async function patchService(id: string, body: Partial<ServiceItem>): Promise<ServiceItem> {
  const res = await fetch(`/api/admin/services/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  await assertOk(res, "Failed to update service");
  const data = (await res.json()) as { service: ServiceItem };
  return data.service;
}

export function ServiceManager({ initial }: { initial: ServiceItem[] }) {
  const [items, setItems] = useState<ServiceItem[]>(initial);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(initial.map((i) => [i.id, toDraft(i)])),
  );
  const [fresh, setFresh] = useState<Draft>({ title: "", desc: "", published: true });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function addService() {
    setError(null);
    setBusyId("new");
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fresh.title.trim(),
          desc: fresh.desc.trim(),
          published: fresh.published,
          sortOrder: items.length ? Math.max(...items.map((i) => i.sortOrder)) + 1 : 0,
        }),
      });
      await assertOk(res, "Failed to add service");
      const data = (await res.json()) as { service: ServiceItem };
      setItems((prev) => [...prev, data.service]);
      setDrafts((prev) => ({ ...prev, [data.service.id]: toDraft(data.service) }));
      setFresh({ title: "", desc: "", published: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add service");
    } finally {
      setBusyId(null);
    }
  }

  async function save(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setError(null);
    setBusyId(id);
    try {
      const updated = await patchService(id, {
        title: draft.title.trim(),
        desc: draft.desc.trim(),
        published: draft.published,
      });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setDrafts((prev) => ({ ...prev, [id]: toDraft(updated) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save service");
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    // Normalise sortOrder to the new positions so ties never occur.
    const reordered = next.map((item, i) => ({ ...item, sortOrder: i }));
    const changed = reordered.filter((item) => {
      const before = items.find((x) => x.id === item.id);
      return before?.sortOrder !== item.sortOrder;
    });

    setError(null);
    setBusyId("reorder");
    try {
      await Promise.all(changed.map((item) => patchService(item.id, { sortOrder: item.sortOrder })));
      setItems(reordered);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder services");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: ServiceItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setError(null);
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/services/${item.id}`, { method: "DELETE" });
      await assertOk(res, "Failed to delete service");
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete service");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />

      <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Add service
        </h2>
        <Field label="Title">
          <input
            className={inputClass}
            value={fresh.title}
            onChange={(e) => setFresh({ ...fresh, title: e.target.value })}
          />
        </Field>
        <Field label="Description">
          <textarea
            rows={2}
            className={textareaClass}
            value={fresh.desc}
            onChange={(e) => setFresh({ ...fresh, desc: e.target.value })}
          />
        </Field>
        <button
          type="button"
          disabled={busyId === "new" || !fresh.title.trim() || !fresh.desc.trim()}
          onClick={() => void addService()}
          className={primaryButtonClass}
        >
          {busyId === "new" ? "Adding…" : "Add service"}
        </button>
      </section>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No services yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => {
            const draft = drafts[item.id] ?? toDraft(item);
            const busy = busyId === item.id || busyId === "reorder";
            return (
              <li
                key={item.id}
                className="flex gap-3 rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={busy || index === 0}
                    onClick={() => void move(index, -1)}
                    className="rounded-md border border-border px-2 py-1 text-xs hover:bg-accent-light disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={busy || index === items.length - 1}
                    onClick={() => void move(index, 1)}
                    className="rounded-md border border-border px-2 py-1 text-xs hover:bg-accent-light disabled:opacity-40"
                  >
                    ↓
                  </button>
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <Field label="Title">
                    <input
                      className={inputClass}
                      value={draft.title}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [item.id]: { ...draft, title: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      rows={2}
                      className={textareaClass}
                      value={draft.desc}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [item.id]: { ...draft, desc: e.target.value },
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
                      disabled={busy}
                      onClick={() => void save(item.id)}
                      className={secondaryButtonClass}
                    >
                      {busyId === item.id ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void remove(item)}
                      className="rounded-md px-2 py-1 text-sm font-medium text-error hover:bg-error/10 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
