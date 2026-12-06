import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyForm } from "@/components/admin/property-form";
import { prisma } from "@/lib/db";
import { getPropertyById } from "@/lib/data/properties";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [property, areaRow] = await Promise.all([
    getPropertyById(id, { includeUnpublished: true }),
    prisma.property.findUnique({ where: { id }, select: { areaId: true } }),
  ]);

  if (!property || !areaRow) notFound();

  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/properties" className="text-sm text-muted hover:text-foreground">
          ← Properties
        </Link>
        <h1 className="mt-1 text-2xl">Edit property</h1>
        <p className="text-sm text-muted">{property.name}</p>
      </header>
      <PropertyForm key={property.id} property={property} areaId={areaRow.areaId} />
    </div>
  );
}
