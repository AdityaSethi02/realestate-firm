"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EnquiryStatus = "NEW" | "CONTACTED" | "CLOSED";
type EnquiryType = "CONSULTATION" | "SITE_VISIT";

interface EnquiryRow {
  id: string;
  type: EnquiryType;
  status: EnquiryStatus;
  name: string | null;
  phone: string;
  email: string | null;
  interest: string | null;
  message: string | null;
  adminNotes: string | null;
  createdAt: string;
  property: { id: string; name: string; slug: string } | null;
}

const statuses: EnquiryStatus[] = ["NEW", "CONTACTED", "CLOSED"];

const typeLabel: Record<EnquiryType, string> = {
  CONSULTATION: "Consultation",
  SITE_VISIT: "Site visit",
};

const statusLabel: Record<EnquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [filter, setFilter] = useState<EnquiryStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const qs = filter === "ALL" ? "" : `?status=${filter}`;
        const res = await fetch(`/api/admin/enquiries${qs}`);
        const data = (await res.json()) as { enquiries?: EnquiryRow[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Failed to load enquiries");
        if (!cancelled) setEnquiries(data.enquiries ?? []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load enquiries");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  function selectFilter(next: EnquiryStatus | "ALL") {
    if (next === filter) return;
    setLoading(true);
    setError(null);
    setFilter(next);
  }

  async function changeStatus(id: string, status: EnquiryStatus) {
    setUpdatingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to update status");
      setEnquiries((prev) =>
        filter !== "ALL" && filter !== status
          ? prev.filter((e) => e.id !== id)
          : prev.map((e) => (e.id === id ? { ...e, status } : e)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  }

  async function saveNotes(e: EnquiryRow) {
    const draft = (noteDrafts[e.id] ?? e.adminNotes ?? "").trim();
    setUpdatingId(e.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${e.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: e.status, adminNotes: draft }),
      });
      const data = (await res.json()) as { enquiry?: { adminNotes: string | null }; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to save notes");
      const saved = data.enquiry?.adminNotes ?? null;
      setEnquiries((prev) => prev.map((x) => (x.id === e.id ? { ...x, adminNotes: saved } : x)));
      setNoteDrafts((prev) => {
        const next = { ...prev };
        delete next[e.id];
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save notes");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Enquiries</h1>
          <p className="text-sm text-muted">{enquiries.length} shown</p>
        </div>
        <div className="flex gap-1">
          {(["ALL", ...statuses] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => selectFilter(s)}
              className={
                filter === s
                  ? "rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground"
                  : "rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-medium text-muted hover:bg-accent-light"
              }
            >
              {s === "ALL" ? "All" : statusLabel[s]}
            </button>
          ))}
        </div>
      </header>

      {error ? (
        <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : enquiries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No enquiries.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Contact</th>
                <th className="px-4 py-2.5 font-medium">Interest</th>
                <th className="px-4 py-2.5 font-medium">Property</th>
                <th className="px-4 py-2.5 font-medium">Received</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Admin notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {enquiries.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="px-4 py-3">{typeLabel[e.type]}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{e.name ?? "—"}</p>
                    <a href={`tel:${e.phone}`} className="block text-xs text-accent hover:underline">
                      {e.phone}
                    </a>
                    {e.email ? (
                      <a href={`mailto:${e.email}`} className="block text-xs text-accent hover:underline">
                        {e.email}
                      </a>
                    ) : null}
                  </td>
                  <td className="max-w-56 px-4 py-3">
                    <p>{e.interest ?? "—"}</p>
                    {e.message ? (
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground" title={e.message}>
                        {e.message}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    {e.property ? (
                      <Link
                        href={`/admin/properties/${e.property.id}`}
                        className="text-accent hover:underline"
                      >
                        {e.property.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                    {new Date(e.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Status for ${e.name ?? e.phone}`}
                      value={e.status}
                      disabled={updatingId === e.id}
                      onChange={(ev) => void changeStatus(e.id, ev.target.value as EnquiryStatus)}
                      className="h-8 rounded-md border border-border bg-surface px-2 text-sm"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="min-w-56 px-4 py-3">
                    <textarea
                      aria-label={`Admin notes for ${e.name ?? e.phone}`}
                      rows={2}
                      value={noteDrafts[e.id] ?? e.adminNotes ?? ""}
                      onChange={(ev) =>
                        setNoteDrafts((prev) => ({ ...prev, [e.id]: ev.target.value }))
                      }
                      className="w-full rounded-md border border-border bg-surface px-2 py-1 text-sm"
                    />
                    {noteDrafts[e.id] !== undefined &&
                    noteDrafts[e.id].trim() !== (e.adminNotes ?? "") ? (
                      <button
                        type="button"
                        disabled={updatingId === e.id}
                        onClick={() => void saveNotes(e)}
                        className="mt-1 rounded-md bg-accent px-3 py-1 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60"
                      >
                        {updatingId === e.id ? "Saving…" : "Save notes"}
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
