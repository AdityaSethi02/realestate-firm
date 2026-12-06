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

type FaqPage = "home" | "services" | "both";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  page: string;
  published: boolean;
}

interface Draft {
  question: string;
  answer: string;
  sortOrder: string;
  page: FaqPage;
  published: boolean;
}

const pages: FaqPage[] = ["both", "home", "services"];

function toPage(value: string): FaqPage {
  return value === "home" || value === "services" ? value : "both";
}

function toDraft(item: FaqItem): Draft {
  return {
    question: item.question,
    answer: item.answer,
    sortOrder: String(item.sortOrder),
    page: toPage(item.page),
    published: item.published,
  };
}

function toPayload(draft: Draft) {
  return {
    question: draft.question.trim(),
    answer: draft.answer.trim(),
    sortOrder: Number(draft.sortOrder) || 0,
    page: draft.page,
    published: draft.published,
  };
}

function FaqEditor({
  draft,
  onChange,
}: {
  draft: Draft;
  onChange: (next: Draft) => void;
}) {
  return (
    <div className="space-y-3">
      <Field label="Question">
        <input
          className={inputClass}
          value={draft.question}
          onChange={(e) => onChange({ ...draft, question: e.target.value })}
        />
      </Field>
      <Field label="Answer">
        <textarea
          rows={3}
          className={textareaClass}
          value={draft.answer}
          onChange={(e) => onChange({ ...draft, answer: e.target.value })}
        />
      </Field>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Page" className="w-32">
          <select
            className={inputClass}
            value={draft.page}
            onChange={(e) => onChange({ ...draft, page: toPage(e.target.value) })}
          >
            {pages.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Order" className="w-24">
          <input
            type="number"
            className={inputClass}
            value={draft.sortOrder}
            onChange={(e) => onChange({ ...draft, sortOrder: e.target.value })}
          />
        </Field>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(e) => onChange({ ...draft, published: e.target.checked })}
          />
          Published
        </label>
      </div>
    </div>
  );
}

function sortFaqs(list: FaqItem[]): FaqItem[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function FaqManager({ initial }: { initial: FaqItem[] }) {
  const [items, setItems] = useState<FaqItem[]>(initial);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(initial.map((i) => [i.id, toDraft(i)])),
  );
  const [fresh, setFresh] = useState<Draft>({
    question: "",
    answer: "",
    sortOrder: String(initial.length ? Math.max(...initial.map((i) => i.sortOrder)) + 1 : 0),
    page: "both",
    published: true,
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function addFaq() {
    setError(null);
    setBusyId("new");
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(fresh)),
      });
      await assertOk(res, "Failed to add FAQ");
      const data = (await res.json()) as { faq: FaqItem };
      setItems((prev) => sortFaqs([...prev, data.faq]));
      setDrafts((prev) => ({ ...prev, [data.faq.id]: toDraft(data.faq) }));
      setFresh((prev) => ({
        ...prev,
        question: "",
        answer: "",
        sortOrder: String(data.faq.sortOrder + 1),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add FAQ");
    } finally {
      setBusyId(null);
    }
  }

  async function saveFaq(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/faqs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(draft)),
      });
      await assertOk(res, "Failed to save FAQ");
      const data = (await res.json()) as { faq: FaqItem };
      setItems((prev) => sortFaqs(prev.map((i) => (i.id === id ? data.faq : i))));
      setDrafts((prev) => ({ ...prev, [id]: toDraft(data.faq) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQ");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteFaq(item: FaqItem) {
    if (!window.confirm(`Delete "${item.question}"?`)) return;
    setError(null);
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/faqs/${item.id}`, { method: "DELETE" });
      await assertOk(res, "Failed to delete FAQ");
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete FAQ");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />

      <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Add FAQ
        </h2>
        <FaqEditor draft={fresh} onChange={setFresh} />
        <button
          type="button"
          disabled={busyId === "new" || !fresh.question.trim() || !fresh.answer.trim()}
          onClick={() => void addFaq()}
          className={primaryButtonClass}
        >
          {busyId === "new" ? "Adding…" : "Add FAQ"}
        </button>
      </section>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No FAQs yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const draft = drafts[item.id] ?? toDraft(item);
            return (
              <li
                key={item.id}
                className="space-y-3 rounded-lg border border-border bg-surface p-4"
              >
                <FaqEditor
                  draft={draft}
                  onChange={(next) => setDrafts((prev) => ({ ...prev, [item.id]: next }))}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void saveFaq(item.id)}
                    className={secondaryButtonClass}
                  >
                    {busyId === item.id ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void deleteFaq(item)}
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
