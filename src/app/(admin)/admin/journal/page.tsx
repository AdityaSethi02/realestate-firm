import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusPill } from "@/components/admin/form-ui";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminJournalPage() {
  const posts = await prisma.journalPost.findMany({ orderBy: { date: "desc" } });

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Journal</h1>
          <p className="text-sm text-muted">{posts.length} total</p>
        </div>
        <Link
          href="/admin/journal/new"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          Add post
        </Link>
      </header>

      {posts.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No posts yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Title</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/journal/${p.id}`} className="font-medium hover:text-accent">
                      {p.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{p.slug}</p>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                    {p.date.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill on={p.published} onLabel="Published" offLabel="Draft" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/journal/${p.id}`}
                        className="rounded-md px-2 py-1 text-sm font-medium text-accent hover:bg-accent-light"
                      >
                        Edit
                      </Link>
                      <DeleteButton endpoint={`/api/admin/journal/${p.id}`} name={p.title} />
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
