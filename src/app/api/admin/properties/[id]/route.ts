import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { listingStatusToDb, mapProperty, propertyTypeToDb } from "@/lib/mappers";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { deleteRemovedStorageUrls } from "@/lib/storage";
import { allAmenities, allListingStatuses, allPropertyTypes } from "@/types/listing";

const updateSchema = z.object({
  slug: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).optional(),
  tagline: z.string().trim().min(1).optional(),
  location: z.string().trim().min(1).optional(),
  address: z.string().trim().min(1).optional(),
  type: z.enum(allPropertyTypes as [string, ...string[]]).optional(),
  status: z.enum(allListingStatuses as [string, ...string[]]).optional(),
  description: z.string().trim().min(1).optional(),
  about: z.string().trim().min(1).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  areaSqFt: z.number().int().min(1).optional(),
  price: z.number().int().min(0).optional(),
  priceLabel: z.string().trim().min(1).optional(),
  amenities: z.array(z.enum(allAmenities as [string, ...string[]])).optional(),
  highlights: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  mapUrl: z.string().url().optional().nullable().or(z.literal("")),
  mapLat: z.number().optional().nullable(),
  mapLng: z.number().optional().nullable(),
  areaId: z.string().min(1).optional(),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        isCover: z.boolean().optional(),
      }),
    )
    .optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const property = await prisma.property.findUnique({
      where: { id },
      include: { images: true, area: { select: { name: true } } },
    });
    if (!property) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ property: mapProperty(property) });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load property" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid property", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const { images, type, status, mapUrl, mapLat, mapLng, ...rest } = data;

    if (images) {
      const existing = await prisma.propertyImage.findMany({
        where: { propertyId: id },
        select: { url: true },
      });
      await prisma.propertyImage.deleteMany({ where: { propertyId: id } });
      await prisma.propertyImage.createMany({
        data: images.map((img, index) => ({
          propertyId: id,
          url: img.url,
          sortOrder: index,
          isCover: img.isCover ?? index === 0,
        })),
      });
      await deleteRemovedStorageUrls(
        existing.map((img) => img.url),
        images.map((img) => img.url),
      );
    }

    const property = await prisma.property.update({
      where: { id },
      data: {
        ...rest,
        ...(type ? { type: propertyTypeToDb(type as never) } : {}),
        ...(status ? { status: listingStatusToDb(status as never) } : {}),
        ...(mapUrl !== undefined ? { mapUrl: mapUrl || null } : {}),
        ...(mapLat !== undefined ? { mapLat } : {}),
        ...(mapLng !== undefined ? { mapLng } : {}),
      },
      include: { images: true, area: { select: { name: true } } },
    });

    revalidatePublicSite([`/properties/${property.slug}`]);
    return NextResponse.json({ property: mapProperty(property) });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin properties PATCH]", error);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    // Soft delete: keep the row (and its enquiries/favorites) but hide it everywhere.
    const property = await prisma.property.update({
      where: { id },
      data: { deletedAt: new Date(), published: false, featured: false },
    });
    revalidatePublicSite([`/properties/${property.slug}`]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin properties DELETE]", error);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}

/** Restore a soft-deleted property. */
export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as { action?: string } | null;
    if (body?.action !== "restore") {
      return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
    }
    const property = await prisma.property.update({
      where: { id },
      data: { deletedAt: null },
      include: { images: true, area: { select: { name: true } } },
    });
    revalidatePublicSite([`/properties/${property.slug}`]);
    return NextResponse.json({ property: mapProperty(property) });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin properties restore]", error);
    return NextResponse.json({ error: "Failed to restore property" }, { status: 500 });
  }
}
