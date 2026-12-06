import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { reviewSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const reviews = await prisma.review.findMany({
      orderBy: { date: "desc" },
      include: { property: { select: { id: true, name: true } } },
    });
    return NextResponse.json({ reviews });
  } catch (error) {
    return handleApiError(error, "list reviews");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, reviewSchema, "review");
    if (!result.ok) return result.response;
    const review = await prisma.review.create({ data: result.data });
    revalidatePublicSite(["/testimonials"]);
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "create review");
  }
}
