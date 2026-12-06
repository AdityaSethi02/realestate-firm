"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface FavoriteUser {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: "USER" | "ADMIN";
  _count: { favorites: number };
  favorites: { id: string; property: { id: string; name: string; slug: string } }[];
}

interface TopFavorited {
  propertyId: string;
  count: number;
  property: { id: string; name: string; slug: string } | null;
}

interface FavoritesResponse {
  users: FavoriteUser[];
  topFavorited: TopFavorited[];
}

export default function AdminFavoritesPage() {
  const [data, setData] = useState<FavoritesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/favorites");
        const json = (await res.json()) as Partial<FavoritesResponse> & { error?: string };
        if (!res.ok) throw new Error(json.error ?? "Failed to load favorites");
        if (!cancelled) {
          setData({ users: json.users ?? [], topFavorited: json.topFavorited ?? [] });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load favorites");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">Favorites</h1>
        <p className="text-sm text-muted">Most saved listings and the users who saved them.</p>
      </header>

      {error ? (
        <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}
      {!data && !error ? <p className="text-sm text-muted">Loading…</p> : null}

      {data ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <section className="space-y-2">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Top favorited
            </h2>
            {data.topFavorited.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-surface p-6 text-center text-sm text-muted">
                No favorites yet.
              </p>
            ) : (
              <ol className="divide-y divide-border rounded-lg border border-border bg-surface">
                {data.topFavorited.map((item, index) => (
                  <li key={item.propertyId} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                    <span className="w-5 text-xs text-muted-foreground">{index + 1}</span>
                    {item.property ? (
                      <Link
                        href={`/admin/properties/${item.property.id}`}
                        className="min-w-0 flex-1 truncate hover:text-accent"
                      >
                        {item.property.name}
                      </Link>
                    ) : (
                      <span className="min-w-0 flex-1 truncate text-muted">Deleted property</span>
                    )}
                    <span className="rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent">
                      {item.count}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="space-y-2">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Users ({data.users.length})
            </h2>
            {data.users.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-surface p-6 text-center text-sm text-muted">
                No users have saved listings.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.users.map((user) => {
                  const extra = user._count.favorites - user.favorites.length;
                  return (
                    <li key={user.id} className="rounded-lg border border-border bg-surface p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">{user.name ?? "Unnamed user"}</p>
                          <a
                            href={`mailto:${user.email}`}
                            className="block text-xs text-accent hover:underline"
                          >
                            {user.email}
                          </a>
                          {user.phone ? (
                            <a
                              href={`tel:${user.phone}`}
                              className="block text-xs text-accent hover:underline"
                            >
                              {user.phone}
                            </a>
                          ) : (
                            <p className="text-xs text-muted-foreground">No phone</p>
                          )}
                        </div>
                        <span className="rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent">
                          {user._count.favorites} saved
                        </span>
                      </div>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {user.favorites.map((fav) => (
                          <li key={fav.id}>
                            <Link
                              href={`/admin/properties/${fav.property.id}`}
                              className="inline-block rounded-md border border-border px-2 py-1 text-xs hover:bg-accent-light"
                            >
                              {fav.property.name}
                            </Link>
                          </li>
                        ))}
                        {extra > 0 ? (
                          <li className="px-1 py-1 text-xs text-muted-foreground">+{extra} more</li>
                        ) : null}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
