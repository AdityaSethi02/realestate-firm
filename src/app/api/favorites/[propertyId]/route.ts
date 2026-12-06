import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ propertyId: string }> },
) {
  try {
    const user = await requireUser();
    const { propertyId } = await context.params;

    await prisma.favorite.deleteMany({
      where: { userId: user.id, propertyId },
    });

    return NextResponse.json({ ok: true, favorited: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[favorites DELETE]", error);
    return NextResponse.json({ error: "Failed to remove favorite" }, { status: 500 });
  }
}
