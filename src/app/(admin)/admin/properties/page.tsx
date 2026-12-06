import Link from "next/link";
import { DeletePropertyButton } from "@/components/admin/delete-property-button";
import { RestorePropertyButton } from "@/components/admin/restore-property-button";
import {
  listAllPropertiesAdmin,
  listDeletedPropertiesAdmin,
} from "@/lib/data/properties";

export const dynamic = "force-dynamic";

function Badge({ on, onLabel, offLabel }: { on: boolean; onLabel: string; offLabel: string }) {
  return (
    <span
      className={
        on
          ? "rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent"
          : "rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground"
      }
    >
      {on ? onLabel : offLabel}
    </span>
  );
}

export default async function AdminPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ trash?: string }>;
}) {
  const params = await searchParams;
  const trash = params.trash === "1";
  const properties = trash
    ? await listDeletedPropertiesAdmin()
    : await listAllPropertiesAdmin();

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Properties</h1>
          <p className="text-sm text-muted">
            {properties.length} {trash ? "in trash" : "total"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={trash ? "/admin/properties" : "/admin/properties?trash=1"}
            className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-background"
          >
            {trash ? "Active list" : "Trash"}
          </Link>
          {!trash ? (
            <Link
              href="/admin/properties/new"
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
            >
              Add property
            </Link>
          ) : null}
        </div>
      </header>

      {properties.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          {trash ? "Trash is empty." : "No properties yet."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Published</th>
                <th className="px-4 py-2.5 font-medium">Featured</th>
                <th className="px-4 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {properties.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    {trash ? (
                      <span className="font-medium">{p.name}</span>
                    ) : (
                      <Link
                        href={`/admin/properties/${p.id}`}
                        className="font-medium hover:text-accent"
                      >
                        {p.name}
                      </Link>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {p.type} · {p.locality} · {p.priceLabel}
                    </p>
                  </td>
                  <td className="px-4 py-3">{p.status}</td>
                  <td className="px-4 py-3">
                    <Badge on={p.published ?? false} onLabel="Published" offLabel="Draft" />
                  </td>
                  <td className="px-4 py-3">
                    <Badge on={p.featured} onLabel="Featured" offLabel="—" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {trash ? (
                        <RestorePropertyButton id={p.id} name={p.name} />
                      ) : (
                        <>
                          <Link
                            href={`/admin/properties/${p.id}`}
                            className="rounded-md px-2 py-1 text-sm font-medium text-accent hover:bg-accent-light"
                          >
                            Edit
                          </Link>
                          <DeletePropertyButton id={p.id} name={p.name} />
                        </>
                      )}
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
