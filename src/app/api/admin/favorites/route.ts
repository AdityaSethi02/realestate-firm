import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const userId = searchParams.get("userId");

    if (propertyId) {
      const favorites = await prisma.favorite.findMany({
        where: { propertyId },
        include: {
          user: {
            select: { id: true, email: true, name: true, phone: true, createdAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ favorites });
    }

    if (userId) {
      const favorites = await prisma.favorite.findMany({
        where: { userId },
        include: {
          property: {
            select: { id: true, name: true, slug: true, priceLabel: true, location: true },
          },
          user: {
            select: { id: true, email: true, name: true, phone: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ favorites });
    }

    const users = await prisma.user.findMany({
      where: { favorites: { some: {} } },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        _count: { select: { favorites: true } },
        favorites: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            property: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const byProperty = await prisma.favorite.groupBy({
      by: ["propertyId"],
      _count: { propertyId: true },
      orderBy: { _count: { propertyId: "desc" } },
      take: 20,
    });

    const propertyIds = byProperty.map((g) => g.propertyId);
    const properties = await prisma.property.findMany({
      where: { id: { in: propertyIds } },
      select: { id: true, name: true, slug: true },
    });
    const nameById = new Map(properties.map((p) => [p.id, p]));

    return NextResponse.json({
      users,
      topFavorited: byProperty.map((g) => ({
        propertyId: g.propertyId,
        count: g._count.propertyId,
        property: nameById.get(g.propertyId) ?? null,
      })),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin favorites]", error);
    return NextResponse.json({ error: "Failed to load favorites" }, { status: 500 });
  }
}
