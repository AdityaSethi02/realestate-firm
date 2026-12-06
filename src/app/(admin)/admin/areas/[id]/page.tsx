import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaForm } from "@/components/admin/area-form";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditAreaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const area = await prisma.area.findUnique({ where: { id } });
  if (!area) notFound();

  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/areas" className="text-sm text-muted hover:text-foreground">
          ← Areas
        </Link>
        <h1 className="mt-1 text-2xl">Edit area</h1>
        <p className="text-sm text-muted">{area.name}</p>
      </header>
      <AreaForm
        key={area.id + area.updatedAt.toISOString()}
        area={{
          id: area.id,
          slug: area.slug,
          name: area.name,
          tagline: area.tagline,
          description: area.description,
          highlights: area.highlights,
          image: area.image,
        }}
      />
    </div>
  );
}
