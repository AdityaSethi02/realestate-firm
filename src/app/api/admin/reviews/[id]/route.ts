import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { reviewUpdateSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await parseJson(request, reviewUpdateSchema, "review");
    if (!result.ok) return result.response;
    const data = result.data;
    const review = await prisma.review.update({
      where: { id },
      data: {
        ...data,
        ...(data.response !== undefined ? { response: data.response || null } : {}),
        ...(data.propertyId !== undefined ? { propertyId: data.propertyId || null } : {}),
      },
    });
    revalidatePublicSite(["/testimonials"]);
    return NextResponse.json({ review });
  } catch (error) {
    return handleApiError(error, "update review");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.review.delete({ where: { id } });
    revalidatePublicSite(["/testimonials"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "delete review");
  }
}
