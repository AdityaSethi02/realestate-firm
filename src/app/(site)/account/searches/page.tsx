"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageLoading } from "@/components/feedback/page-loading";
import { useToast } from "@/components/providers/toast-provider";
import { isSupabaseConfigured } from "@/lib/supabase/client";

type SavedSearch = {
  id: string;
  name: string | null;
  locality: string | null;
  status: string | null;
  beds: number | null;
  maxPrice: number | null;
  types: string[];
  emailAlerts: boolean;
  createdAt: string;
};

export default function SavedSearchesPage() {
  const { showToast } = useToast();
  const configured = isSupabaseConfigured();
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(configured);

  useEffect(() => {
    if (!configured) return;

    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/saved-searches");
        if (cancelled) return;
        if (res.status === 401) {
          setSearches([]);
          return;
        }
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        setSearches(data.searches ?? []);
      } catch {
        if (!cancelled) showToast("Could not load saved searches", "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [configured, showToast]);

  async function toggleAlerts(search: SavedSearch) {
    const res = await fetch(`/api/saved-searches/${search.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailAlerts: !search.emailAlerts }),
    });
    if (!res.ok) {
      showToast("Could not update alerts", "error");
      return;
    }
    setSearches((prev) =>
      prev.map((s) =>
        s.id === search.id ? { ...s, emailAlerts: !s.emailAlerts } : s,
      ),
    );
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this saved search?")) return;
    const res = await fetch(`/api/saved-searches/${id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("Could not delete", "error");
      return;
    }
    setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  if (!configured) {
    return (
      <div className="section-padding">
        <div className="container-page">
          <EmptyState
            title="Sign-in required"
            description="Configure auth and sign in to save search alerts."
            actionLabel="Sign in"
            actionHref="/login?next=/account/searches"
          />
        </div>
      </div>
    );
  }

  if (loading) return <PageLoading />;

  return (
    <div className="section-padding">
      <div className="container-page max-w-3xl">
        <h1 className="font-serif text-3xl">Saved searches</h1>
        <p className="mt-2 text-muted">
          Get optional email alerts when new listings match your filters.
        </p>

        {searches.length === 0 ? (
          <EmptyState
            className="mt-10"
            title="No saved searches yet"
            description="On the properties page, set your filters and click Save search."
            actionLabel="Browse properties"
            actionHref="/properties"
          />
        ) : (
          <ul className="mt-10 space-y-4">
            {searches.map((search) => {
              const qs = new URLSearchParams();
              if (search.locality) qs.set("locality", search.locality);
              if (search.status) qs.set("status", search.status);
              if (search.beds) qs.set("beds", String(search.beds));
              const href = qs.toString() ? `/properties?${qs}` : "/properties";
              return (
                <li
                  key={search.id}
                  className="rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        {search.name || "Untitled search"}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {[
                          search.status,
                          search.locality,
                          search.beds ? `${search.beds}+ BHK` : null,
                          search.types.length ? search.types.join(", ") : null,
                          search.maxPrice
                            ? `up to ₹${search.maxPrice.toLocaleString("en-IN")}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Any listing"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={href}
                        className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent-light"
                      >
                        View
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void toggleAlerts(search)}
                      >
                        {search.emailAlerts ? "Alerts on" : "Alerts off"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void remove(search.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
