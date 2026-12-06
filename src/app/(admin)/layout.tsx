import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getCurrentProfile } from "@/lib/auth";
import { getSiteContent } from "@/lib/data/settings";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "ADMIN") redirect("/");

  const site = await getSiteContent();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <aside className="border-b border-border bg-surface md:min-h-screen md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:flex-col md:items-stretch md:gap-4 md:py-5">
          <div>
            <p className="font-serif text-lg leading-tight">{site.name}</p>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Admin
            </p>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/"
              className="rounded-md px-3 py-1.5 text-sm text-muted hover:text-foreground"
            >
              View site
            </Link>
            <SignOutButton />
          </div>
        </div>
        <div className="px-2 pb-2 md:px-3">
          <AdminNav />
        </div>
        <div className="mt-auto hidden space-y-2 border-t border-border p-3 md:block">
          <p className="truncate text-xs text-muted-foreground" title={profile.email}>
            {profile.email}
          </p>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="text-sm font-medium text-accent hover:underline"
            >
              View site
            </Link>
            <SignOutButton />
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
