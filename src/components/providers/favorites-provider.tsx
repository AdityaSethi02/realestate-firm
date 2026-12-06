"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const GUEST_KEY = "tandon-realty-favorites";

interface FavoritesContextValue {
  favorites: string[];
  loading: boolean;
  toggleFavorite: (propertyId: string) => Promise<void>;
  isFavorite: (propertyId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readGuestFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeGuestFavorites(ids: string[]) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(ids));
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function mergeGuest(guestIds: string[]) {
      if (!guestIds.length) return null;
      const res = await fetch("/api/favorites/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyIds: guestIds }),
      });
      if (!res.ok) return null;
      localStorage.removeItem(GUEST_KEY);
      const data = await res.json();
      return (data.favorites as string[]) ?? null;
    }

    async function load() {
      if (!configured) {
        if (!cancelled) {
          setFavorites(readGuestFavorites());
          setAuthed(false);
          setLoading(false);
        }
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;

      if (!user) {
        setAuthed(false);
        setFavorites(readGuestFavorites());
        setLoading(false);
        return;
      }

      setAuthed(true);
      try {
        const guestIds = readGuestFavorites();
        const merged = await mergeGuest(guestIds);
        if (merged) {
          if (!cancelled) setFavorites(merged);
          return;
        }

        const res = await fetch("/api/favorites");
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setFavorites(data.favorites ?? []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    if (!configured) return;

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void load();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [configured]);

  const toggleFavorite = useCallback(
    async (propertyId: string) => {
      const currently = favorites.includes(propertyId);
      const next = currently
        ? favorites.filter((id) => id !== propertyId)
        : [...favorites, propertyId];

      setFavorites(next);

      if (!authed) {
        writeGuestFavorites(next);
        if (!configured) return;
        // Soft nudge: allow guest save locally; login later merges.
        return;
      }

      try {
        if (currently) {
          const res = await fetch(`/api/favorites/${propertyId}`, { method: "DELETE" });
          if (!res.ok) throw new Error("Failed to unfavorite");
        } else {
          const res = await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ propertyId }),
          });
          if (!res.ok) throw new Error("Failed to favorite");
        }
      } catch {
        setFavorites(favorites);
      }
    },
    [authed, configured, favorites],
  );

  const isFavorite = useCallback(
    (propertyId: string) => favorites.includes(propertyId),
    [favorites],
  );

  return (
    <FavoritesContext.Provider
      value={{ favorites, loading, toggleFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}
