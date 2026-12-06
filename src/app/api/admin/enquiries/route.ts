import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const enquiries = await prisma.enquiry.findMany({
      where: status
        ? { status: status as "NEW" | "CONTACTED" | "CLOSED" }
        : undefined,
      include: {
        property: { select: { id: true, name: true, slug: true } },
        user: { select: { id: true, email: true, name: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ enquiries });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to list enquiries" }, { status: 500 });
  }
}
