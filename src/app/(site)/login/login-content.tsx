"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Icons } from "@/components/icons";
import { useToast } from "@/components/providers/toast-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot";

export default function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const next = searchParams.get("next") || "/properties";
  const initialMode = searchParams.get("mode");
  const [mode, setMode] = useState<Mode>(
    initialMode === "signup" ? "signup" : initialMode === "forgot" ? "forgot" : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const configured = isSupabaseConfigured();

  async function syncProfile() {
    await fetch("/api/auth/sync", { method: "POST" }).catch(() => null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      showToast("Auth is not configured yet. Add Supabase keys to .env", "error");
      return;
    }
    setBusy(true);
    const supabase = createClient();

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/account")}`,
        });
        if (error) throw error;
        showToast("Check your email for a password reset link", "success");
        setMode("login");
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name, phone },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          await syncProfile();
          showToast("Account created", "success");
          router.push(next);
          router.refresh();
        } else {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInError) throw signInError;
          await syncProfile();
          showToast("Account created", "success");
          router.push(next);
          router.refresh();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await syncProfile();
        showToast("Signed in", "success");
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Authentication failed", "error");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    if (!configured) {
      showToast("Auth is not configured yet. Add Supabase keys to .env", "error");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      showToast(error.message, "error");
      setBusy(false);
    }
  }

  const title =
    mode === "forgot" ? "Reset password" : mode === "login" ? "Welcome back" : "Create your account";
  const subtitle =
    mode === "forgot"
      ? "Enter your email and we’ll send a reset link."
      : mode === "login"
        ? "Sign in to manage saved properties and your account."
        : "Create an account to save properties and request consultations.";

  return (
    <div className="section-padding">
      <div className="container-page flex justify-center">
        <Card className="w-full max-w-md" padding="lg">
          <div className="text-center">
            <h1 className="font-serif text-3xl">{title}</h1>
            <p className="mt-2 text-sm text-muted">{subtitle}</p>
          </div>

          <form className="mt-8 space-y-4" onSubmit={onSubmit}>
            {mode === "signup" && (
              <>
                <Input
                  label="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </>
            )}
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {mode !== "forgot" && (
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            )}
            {mode === "login" && (
              <button
                type="button"
                className="text-sm text-accent hover:underline"
                onClick={() => setMode("forgot")}
              >
                Forgot password?
              </button>
            )}
            <Button type="submit" fullWidth disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "forgot"
                  ? "Send reset link"
                  : mode === "login"
                    ? "Sign in"
                    : "Create account"}
            </Button>
          </form>

          {mode !== "forgot" && (
            <>
              <div className="my-6 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                variant="outline"
                fullWidth
                className="gap-3"
                onClick={signInWithGoogle}
                disabled={busy}
              >
                <Icons.Google className="h-4 w-4" />
                Continue with Google
              </Button>
            </>
          )}

          {searchParams.get("error") && (
            <p className="mt-4 text-center text-sm text-error">
              Sign-in failed. Please try again.
            </p>
          )}

          <p className="mt-8 text-center text-sm text-muted">
            {mode === "forgot" ? (
              <>
                Remembered it?{" "}
                <button
                  type="button"
                  className="font-medium text-foreground underline-offset-2 hover:underline"
                  onClick={() => setMode("login")}
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                {mode === "login" ? "New here?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  className="font-medium text-foreground underline-offset-2 hover:underline"
                  onClick={() => setMode(mode === "login" ? "signup" : "login")}
                >
                  {mode === "login" ? "Create an account" : "Sign in"}
                </button>
              </>
            )}
          </p>
        </Card>
      </div>
    </div>
  );
}
