import Link from "next/link";
import { hasDatabase, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

interface StatProps {
  label: string;
  value: number;
  href: string;
  hint?: string;
}

function Stat({ label, value, href, hint }: StatProps) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent"
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-serif text-3xl text-foreground">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
    </Link>
  );
}

interface DashboardData {
  properties: number;
  published: number;
  newEnquiries: number;
  closedThisMonth: number;
  usersWithFavorites: number;
  totalFavorites: number;
  journalPosts: number;
  pendingReviews: number;
  topFavorited: { id: string; name: string; count: number }[];
  recentEnquiries: {
    id: string;
    name: string | null;
    phone: string;
    type: string;
    status: string;
    createdAt: Date;
    propertyName: string | null;
  }[];
}

async function loadDashboard(): Promise<DashboardData | null> {
  if (!hasDatabase()) return null;
  try {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [
      properties,
      published,
      newEnquiries,
      closedThisMonth,
      usersWithFavorites,
      totalFavorites,
      journalPosts,
      pendingReviews,
      favoriteGroups,
      recent,
    ] = await Promise.all([
      prisma.property.count({ where: { deletedAt: null } }),
      prisma.property.count({ where: { deletedAt: null, published: true } }),
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.enquiry.count({ where: { status: "CLOSED", updatedAt: { gte: monthStart } } }),
      prisma.user.count({ where: { favorites: { some: {} } } }),
      prisma.favorite.count(),
      prisma.journalPost.count(),
      prisma.review.count({ where: { published: false } }),
      prisma.favorite.groupBy({
        by: ["propertyId"],
        where: { property: { deletedAt: null } },
        _count: { propertyId: true },
        orderBy: { _count: { propertyId: "desc" } },
        take: 5,
      }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { property: { select: { name: true } } },
      }),
    ]);

    const topProps = favoriteGroups.length
      ? await prisma.property.findMany({
          where: { id: { in: favoriteGroups.map((g) => g.propertyId) } },
          select: { id: true, name: true },
        })
      : [];
    const nameById = new Map(topProps.map((p) => [p.id, p.name]));

    return {
      properties,
      published,
      newEnquiries,
      closedThisMonth,
      usersWithFavorites,
      totalFavorites,
      journalPosts,
      pendingReviews,
      topFavorited: favoriteGroups.map((g) => ({
        id: g.propertyId,
        name: nameById.get(g.propertyId) ?? "Unknown property",
        count: g._count.propertyId,
      })),
      recentEnquiries: recent.map((e) => ({
        id: e.id,
        name: e.name,
        phone: e.phone,
        type: e.type,
        status: e.status,
        createdAt: e.createdAt,
        propertyName: e.property?.name ?? null,
      })),
    };
  } catch (error) {
    console.error("[admin dashboard]", error);
    return null;
  }
}

const typeLabel: Record<string, string> = {
  CONSULTATION: "Consultation",
  SITE_VISIT: "Site visit",
};

const statusLabel: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

export default async function AdminDashboardPage() {
  const data = await loadDashboard();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">Dashboard</h1>
        <p className="text-sm text-muted">Overview of listings, leads and content.</p>
      </header>

      {!data ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          Database unavailable. Check DATABASE_URL and that migrations are applied.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Properties"
              value={data.properties}
              href="/admin/properties"
              hint="Active, not deleted"
            />
            <Stat
              label="Published"
              value={data.published}
              href="/admin/properties"
              hint={`${data.properties - data.published} drafts`}
            />
            <Stat
              label="New enquiries"
              value={data.newEnquiries}
              href="/admin/enquiries"
              hint="Awaiting follow-up"
            />
            <Stat
              label="Closed this month"
              value={data.closedThisMonth}
              href="/admin/enquiries"
            />
            <Stat
              label="Users with favorites"
              value={data.usersWithFavorites}
              href="/admin/favorites"
            />
            <Stat
              label="Total favorites"
              value={data.totalFavorites}
              href="/admin/favorites"
            />
            <Stat label="Journal posts" value={data.journalPosts} href="/admin/journal" />
            <Stat
              label="Reviews pending"
              value={data.pendingReviews}
              href="/admin/reviews"
              hint="Unpublished"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-lg border border-border bg-surface p-4">
              <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Top favorited
              </h2>
              {data.topFavorited.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No favorites yet.</p>
              ) : (
                <ol className="mt-3 divide-y divide-border">
                  {data.topFavorited.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <Link
                        href={`/admin/properties/${p.id}`}
                        className="truncate font-medium hover:text-accent"
                      >
                        {p.name}
                      </Link>
                      <span className="shrink-0 rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent">
                        {p.count} {p.count === 1 ? "favorite" : "favorites"}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-lg border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Recent enquiries
                </h2>
                <Link href="/admin/enquiries" className="text-xs text-accent hover:underline">
                  View all
                </Link>
              </div>
              {data.recentEnquiries.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No enquiries yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {data.recentEnquiries.map((e) => (
                    <li key={e.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{e.name ?? e.phone}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {typeLabel[e.type] ?? e.type}
                          {e.propertyName ? ` · ${e.propertyName}` : ""} ·{" "}
                          {e.createdAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted">
                        {statusLabel[e.status] ?? e.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/properties/new"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          Add property
        </Link>
        <Link
          href="/admin/enquiries"
          className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-accent-light"
        >
          Review enquiries
        </Link>
      </div>
    </div>
  );
}
