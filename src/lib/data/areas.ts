import { getPrisma } from "@/lib/db";
import { mapArea, mapProperty } from "@/lib/mappers";
import type { Area, Property } from "@/types/listing";

export async function listAreas(): Promise<Area[]> {
  const rows = await getPrisma().area.findMany({ orderBy: { name: "asc" } });
  return rows.map(mapArea);
}

export async function getAreaBySlug(slug: string): Promise<Area | null> {
  const row = await getPrisma().area.findUnique({ where: { slug } });
  return row ? mapArea(row) : null;
}

export async function getListingCountForArea(name: string): Promise<number> {
  return getPrisma().property.count({
    where: { published: true, deletedAt: null, area: { name } },
  });
}

/** One query for areas + published listing counts (avoids N+1 on /areas). */
export async function listAreasWithCounts(): Promise<
  { area: Area; count: number }[]
> {
  const prisma = getPrisma();
  const rows = await prisma.area.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          properties: {
            where: { published: true, deletedAt: null },
          },
        },
      },
    },
  });
  return rows.map((row) => ({
    area: mapArea(row),
    count: row._count.properties,
  }));
}

export async function getPropertiesForArea(name: string): Promise<Property[]> {
  const rows = await getPrisma().property.findMany({
    where: { published: true, deletedAt: null, area: { name } },
    include: { images: true, area: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapProperty);
}
