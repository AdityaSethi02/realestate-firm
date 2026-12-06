import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { listAllPropertiesAdmin } from "@/lib/data/properties";
import { listingStatusToDb, propertyTypeToDb } from "@/lib/mappers";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { allAmenities, allListingStatuses, allPropertyTypes } from "@/types/listing";

const propertySchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  location: z.string().trim().min(1),
  address: z.string().trim().min(1),
  type: z.enum(allPropertyTypes as [string, ...string[]]),
  status: z.enum(allListingStatuses as [string, ...string[]]),
  description: z.string().trim().min(1),
  about: z.string().trim().min(1),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  areaSqFt: z.number().int().min(1),
  price: z.number().int().min(0),
  priceLabel: z.string().trim().min(1),
  amenities: z.array(z.enum(allAmenities as [string, ...string[]])).default([]),
  highlights: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  mapUrl: z.string().url().optional().nullable().or(z.literal("")),
  mapLat: z.number().optional().nullable(),
  mapLng: z.number().optional().nullable(),
  areaId: z.string().min(1),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        isCover: z.boolean().optional(),
      }),
    )
    .default([]),
});

export async function GET() {
  try {
    await requireAdmin();
    const properties = await listAllPropertiesAdmin();
    return NextResponse.json({ properties });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to list properties" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid property", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const property = await prisma.property.create({
      data: {
        slug: data.slug,
        name: data.name,
        tagline: data.tagline,
        location: data.location,
        address: data.address,
        type: propertyTypeToDb(data.type as never),
        status: listingStatusToDb(data.status as never),
        description: data.description,
        about: data.about,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        areaSqFt: data.areaSqFt,
        price: data.price,
        priceLabel: data.priceLabel,
        amenities: data.amenities,
        highlights: data.highlights,
        featured: data.featured,
        published: data.published,
        mapUrl: data.mapUrl || null,
        mapLat: data.mapLat ?? null,
        mapLng: data.mapLng ?? null,
        areaId: data.areaId,
        images: {
          create: data.images.map((img, index) => ({
            url: img.url,
            sortOrder: index,
            isCover: img.isCover ?? index === 0,
          })),
        },
      },
      include: { images: true, area: { select: { name: true } } },
    });

    revalidatePublicSite([`/properties/${property.slug}`]);
    return NextResponse.json({ property }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin properties POST]", error);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
