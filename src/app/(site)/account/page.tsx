"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/feedback/empty-state";
import { useToast } from "@/components/providers/toast-provider";
import { isSupabaseConfigured } from "@/lib/supabase/client";

interface Profile {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const configured = isSupabaseConfigured();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(configured);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    async function load() {
      const res = await fetch("/api/auth/me");
      if (res.status === 401) {
        if (!cancelled) {
          setProfile(null);
          setLoading(false);
        }
        return;
      }
      if (!res.ok) {
        if (!cancelled) setLoading(false);
        return;
      }
      const data = (await res.json()) as { user: Profile };
      if (!cancelled) {
        setProfile(data.user);
        setName(data.user.name ?? "");
        setPhone(data.user.phone ?? "");
        setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || null,
          phone: phone.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save");
      }
      const data = (await res.json()) as { user: Profile };
      setProfile(data.user);
      showToast("Profile updated", "success");
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="section-padding">
        <div className="container-page max-w-lg">
          <p className="text-sm text-muted">Loading…</p>
        </div>
      </div>
    );
  }

  if (!configured || !profile) {
    return (
      <div className="section-padding">
        <div className="container-page">
          <EmptyState
            title="Sign in to manage your profile"
            description="Save properties, searches, and keep your contact details up to date."
            actionLabel="Sign in"
            actionHref="/login?next=/account"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container-page max-w-lg">
        <h1 className="font-serif text-3xl">Your profile</h1>
        <p className="mt-2 text-sm text-muted">{profile.email}</p>

        <Card className="mt-8" padding="lg">
          <form className="space-y-4" onSubmit={onSave}>
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </Card>

        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/favorites" variant="outline" size="sm">
            Saved properties
          </ButtonLink>
          <ButtonLink href="/account/searches" variant="outline" size="sm">
            Saved searches
          </ButtonLink>
          {profile.role === "ADMIN" ? (
            <ButtonLink href="/admin" variant="outline" size="sm">
              Admin
            </ButtonLink>
          ) : null}
          <Link href="/login?mode=forgot" className="text-sm text-accent hover:underline self-center">
            Reset password
          </Link>
        </div>
      </div>
    </div>
  );
}
