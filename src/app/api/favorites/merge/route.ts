import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

const schema = z.object({
  propertyIds: z.array(z.string().min(1)).max(100),
});

/** Merge guest (localStorage) favorites into the signed-in user's account. */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const ids = [...new Set(parsed.data.propertyIds)];
    if (!ids.length) {
      return NextResponse.json({ favorites: [] });
    }

    const existing = await prisma.property.findMany({
      where: { id: { in: ids }, deletedAt: null },
      select: { id: true },
    });
    const validIds = existing.map((p) => p.id);

    await prisma.$transaction(
      validIds.map((propertyId) =>
        prisma.favorite.upsert({
          where: {
            userId_propertyId: { userId: user.id, propertyId },
          },
          create: { userId: user.id, propertyId },
          update: {},
        }),
      ),
    );

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      select: { propertyId: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      favorites: favorites.map((f) => f.propertyId),
      merged: validIds.length,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[favorites merge]", error);
    return NextResponse.json({ error: "Failed to merge favorites" }, { status: 500 });
  }
}
