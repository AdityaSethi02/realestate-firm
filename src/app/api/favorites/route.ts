import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const full = new URL(request.url).searchParams.get("full") === "1";

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: full
        ? {
            property: {
              include: {
                images: true,
                area: { select: { name: true } },
              },
            },
          }
        : undefined,
    });

    if (full) {
      const { mapProperty } = await import("@/lib/mappers");
      return NextResponse.json({
        favorites: favorites.map((f) => f.propertyId),
        properties: favorites
          .map((f) => ("property" in f && f.property ? mapProperty(f.property as never) : null))
          .filter(Boolean),
      });
    }

    return NextResponse.json({
      favorites: favorites.map((f) => f.propertyId),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[favorites GET]", error);
    return NextResponse.json({ error: "Failed to load favorites" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const propertyId = body?.propertyId as string | undefined;
    if (!propertyId) {
      return NextResponse.json({ error: "propertyId required" }, { status: 400 });
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    await prisma.favorite.upsert({
      where: {
        userId_propertyId: { userId: user.id, propertyId },
      },
      create: { userId: user.id, propertyId },
      update: {},
    });

    return NextResponse.json({ ok: true, favorited: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[favorites POST]", error);
    return NextResponse.json({ error: "Failed to save favorite" }, { status: 500 });
  }
}
