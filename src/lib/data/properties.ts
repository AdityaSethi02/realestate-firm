import { getPrisma } from "@/lib/db";
import { mapProperty, listingStatusToDb, propertyTypeToDb } from "@/lib/mappers";
import type { ListingStatus, Property, PropertyType } from "@/types/listing";
import type { Prisma } from "@/generated/prisma";

const include = {
  images: true,
  area: { select: { name: true } },
} satisfies Prisma.PropertyInclude;

export async function listPublishedProperties(filters?: {
  status?: ListingStatus | null;
  locality?: string | null;
  beds?: number | null;
  maxPrice?: number | null;
  types?: PropertyType[] | null;
  featured?: boolean;
}): Promise<Property[]> {
  const prisma = getPrisma();
  const where: Prisma.PropertyWhereInput = { published: true, deletedAt: null };

  if (filters?.status) where.status = listingStatusToDb(filters.status);
  if (filters?.locality) where.area = { name: filters.locality };
  if (filters?.beds && filters.beds > 0) where.bedrooms = { gte: filters.beds };
  if (filters?.maxPrice) where.price = { lte: filters.maxPrice };
  if (filters?.types?.length) {
    where.type = { in: filters.types.map(propertyTypeToDb) };
  }
  if (filters?.featured) where.featured = true;

  const rows = await prisma.property.findMany({
    where,
    include,
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
  });

  return rows.map(mapProperty);
}

export async function getPropertyBySlug(
  slug: string,
  opts?: { includeUnpublished?: boolean },
): Promise<Property | null> {
  const row = await getPrisma().property.findFirst({
    where: {
      slug,
      deletedAt: null,
      ...(opts?.includeUnpublished ? {} : { published: true }),
    },
    include,
  });
  return row ? mapProperty(row) : null;
}

export async function getPropertyById(
  id: string,
  opts?: { includeUnpublished?: boolean },
): Promise<Property | null> {
  const row = await getPrisma().property.findFirst({
    where: {
      id,
      deletedAt: null,
      ...(opts?.includeUnpublished ? {} : { published: true }),
    },
    include,
  });
  return row ? mapProperty(row) : null;
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  const rows = await getPrisma().property.findMany({
    where: { published: true, featured: true, deletedAt: null },
    include,
    take: limit,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapProperty);
}

export async function getLocalities(): Promise<string[]> {
  const areas = await getPrisma().area.findMany({
    where: { properties: { some: { published: true, deletedAt: null } } },
    select: { name: true },
    orderBy: { name: "asc" },
  });
  return areas.map((a) => a.name);
}

export async function listAllPropertiesAdmin(): Promise<Property[]> {
  const rows = await getPrisma().property.findMany({
    where: { deletedAt: null },
    include,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapProperty);
}

export async function listDeletedPropertiesAdmin(): Promise<Property[]> {
  const rows = await getPrisma().property.findMany({
    where: { deletedAt: { not: null } },
    include,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapProperty);
}

export async function getPropertiesByIds(ids: string[]): Promise<Property[]> {
  if (!ids.length) return [];

  const rows = await getPrisma().property.findMany({
    where: { id: { in: ids }, published: true, deletedAt: null },
    include,
  });
  const byId = new Map(rows.map((r) => [r.id, mapProperty(r)]));
  return ids.map((id) => byId.get(id)).filter(Boolean) as Property[];
}
