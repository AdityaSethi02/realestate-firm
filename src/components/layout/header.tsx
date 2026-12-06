"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Drawer } from "@/components/ui/drawer";
import { Button, ButtonLink } from "@/components/ui/button";
import { CompanyLogo, Icons } from "@/components/icons";
import {
  useSiteContact,
  useSiteContent,
} from "@/components/providers/site-contact-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const site = useSiteContent();
  const contact = useSiteContact();
  const configured = isSupabaseConfigured();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(!configured);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    if (!configured) return;

    const supabase = createClient();
    let cancelled = false;

    async function resolveRole(signedIn: boolean) {
      if (!signedIn) {
        setIsAdmin(false);
        return;
      }
      try {
        const res = await fetch("/api/auth/sync", { method: "POST" });
        if (!res.ok) {
          setIsAdmin(false);
          return;
        }
        const data = (await res.json()) as { user?: { role?: string } };
        setIsAdmin(data.user?.role === "ADMIN");
      } catch {
        setIsAdmin(false);
      }
    }

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      const signedIn = Boolean(user);
      setAuthed(signedIn);
      await resolveRole(signedIn);
      if (!cancelled) setAuthReady(true);
    }

    void load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const signedIn = Boolean(session?.user);
      setAuthed(signedIn);
      void resolveRole(signedIn).then(() => {
        if (!cancelled) setAuthReady(true);
      });
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setAccountOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setAuthed(false);
      setIsAdmin(false);
      setAccountOpen(false);
      closeMobile();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const authHref = `/login?next=${encodeURIComponent(pathname || "/")}`;
  const navLinkClass = (active: boolean) =>
    cn(
      "relative text-sm font-medium transition-colors hover:text-accent",
      active ? "text-accent" : "text-accent/70",
      "after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200",
      "hover:after:scale-x-100",
      active && "after:scale-x-100",
    );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-accent/15 bg-accent-foreground/95 text-accent backdrop-blur-sm">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[4.5rem]">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center overflow-visible"
            aria-label={`${site.name} home`}
          >
            <CompanyLogo className="h-14 w-auto shrink-0 sm:h-16" />
          </Link>

          <nav className="hidden items-center gap-6 xl:gap-8 lg:flex" aria-label="Main">
            {navigation.main.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href} className={navLinkClass(active)}>
                  {item.label}
                </Link>
              );
            })}
            {isAdmin ? (
              <Link href="/admin" className={navLinkClass(pathname.startsWith("/admin"))}>
                Admin
              </Link>
            ) : null}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="hidden items-center gap-1 sm:gap-2 lg:flex">
              <Link
                href="/favorites"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-accent/70 transition-colors hover:bg-accent/10 hover:text-accent"
                aria-label="Saved properties"
              >
                <Icons.Heart className="h-5 w-5" />
              </Link>
              {authReady &&
                (authed ? (
                  <div className="relative" ref={menuRef}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAccountOpen((o) => !o)}
                      className="border-accent/25 bg-transparent text-accent hover:bg-accent/10"
                      aria-expanded={accountOpen}
                      aria-haspopup="menu"
                    >
                      Account
                    </Button>
                    {accountOpen ? (
                      <div
                        role="menu"
                        className="absolute right-0 z-50 mt-2 min-w-[11rem] rounded-lg border border-border bg-surface py-1 text-foreground shadow-soft"
                      >
                        <Link
                          href="/account"
                          role="menuitem"
                          className="block px-3 py-2 text-sm hover:bg-background"
                          onClick={() => setAccountOpen(false)}
                        >
                          Profile
                        </Link>
                        <Link
                          href="/favorites"
                          role="menuitem"
                          className="block px-3 py-2 text-sm hover:bg-background"
                          onClick={() => setAccountOpen(false)}
                        >
                          Saved
                        </Link>
                        <Link
                          href="/account/searches"
                          role="menuitem"
                          className="block px-3 py-2 text-sm hover:bg-background"
                          onClick={() => setAccountOpen(false)}
                        >
                          Saved searches
                        </Link>
                        {isAdmin ? (
                          <Link
                            href="/admin"
                            role="menuitem"
                            className="block px-3 py-2 text-sm hover:bg-background"
                            onClick={() => setAccountOpen(false)}
                          >
                            Admin
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          role="menuitem"
                          className="block w-full px-3 py-2 text-left text-sm hover:bg-background disabled:opacity-60"
                          onClick={() => void handleSignOut()}
                          disabled={signingOut}
                        >
                          {signingOut ? "Signing out…" : "Log out"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <ButtonLink
                    href={authHref}
                    variant="outline"
                    size="sm"
                    className="border-accent/25 bg-transparent text-accent hover:bg-accent/10"
                  >
                    Sign in
                  </ButtonLink>
                ))}
              <ButtonLink href="/contact" variant="secondary" size="sm">
                Book consultation
              </ButtonLink>
            </div>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-accent touch-manipulation hover:bg-accent/10 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icons.Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <Drawer
        open={mobileOpen}
        onCloseAction={() => setMobileOpen(false)}
        title={site.name}
        side="right"
        fullWidth
        className="bg-header text-header-foreground"
      >
        <nav className="flex flex-col gap-1 p-4" aria-label="Mobile">
          {navigation.main.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className={cn(
                "rounded-lg px-4 py-3 text-base font-medium transition-colors",
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "bg-header-foreground/10 text-highlight"
                  : "text-header-foreground hover:bg-header-foreground/5",
              )}
            >
              {item.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link
              href="/admin"
              onClick={closeMobile}
              className={cn(
                "rounded-lg px-4 py-3 text-base font-medium transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-header-foreground/10 text-highlight"
                  : "text-header-foreground hover:bg-header-foreground/5",
              )}
            >
              Admin
            </Link>
          ) : null}
          <hr className="my-3 border-header-muted/25" />
          <Link
            href="/favorites"
            onClick={closeMobile}
            className="rounded-lg px-4 py-3 text-base text-header-foreground hover:bg-header-foreground/5"
          >
            Saved
          </Link>
          {authReady && authed ? (
            <>
              <Link
                href="/account"
                onClick={closeMobile}
                className="rounded-lg px-4 py-3 text-base text-header-foreground hover:bg-header-foreground/5"
              >
                Profile
              </Link>
              <Link
                href="/account/searches"
                onClick={closeMobile}
                className="rounded-lg px-4 py-3 text-base text-header-foreground hover:bg-header-foreground/5"
              >
                Saved searches
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="rounded-lg px-4 py-3 text-left text-base text-header-foreground hover:bg-header-foreground/5 disabled:opacity-60"
              >
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </>
          ) : (
            <Link
              href={authHref}
              onClick={closeMobile}
              className="rounded-lg px-4 py-3 text-base text-header-foreground hover:bg-header-foreground/5"
            >
              Sign in
            </Link>
          )}
          <ButtonLink href="/contact" fullWidth className="mt-4" onClick={closeMobile}>
            Book consultation
          </ButtonLink>
          <ButtonLink
            href={`tel:${contact.phone.replace(/\s/g, "")}`}
            variant="outline"
            fullWidth
            className="mt-2 border-header-muted/40 bg-transparent text-header-foreground hover:bg-header-foreground/10"
            onClick={closeMobile}
          >
            Call {contact.phone}
          </ButtonLink>
        </nav>
      </Drawer>
    </>
  );
}
