import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAreasPage() {
  const areas = await prisma.area.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { properties: true } } },
  });

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Areas</h1>
          <p className="text-sm text-muted">{areas.length} total</p>
        </div>
        <Link
          href="/admin/areas/new"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          Add area
        </Link>
      </header>

      {areas.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No areas yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Slug</th>
                <th className="px-4 py-2.5 font-medium">Properties</th>
                <th className="px-4 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {areas.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/areas/${a.id}`} className="font-medium hover:text-accent">
                      {a.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{a.tagline}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{a.slug}</td>
                  <td className="px-4 py-3">{a._count.properties}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/areas/${a.id}`}
                        className="rounded-md px-2 py-1 text-sm font-medium text-accent hover:bg-accent-light"
                      >
                        Edit
                      </Link>
                      <DeleteButton endpoint={`/api/admin/areas/${a.id}`} name={a.name} />
                    </div>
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
