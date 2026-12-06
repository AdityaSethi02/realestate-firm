import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { faqUpdateSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await parseJson(request, faqUpdateSchema, "faq");
    if (!result.ok) return result.response;
    const faq = await prisma.faq.update({ where: { id }, data: result.data });
    revalidatePublicSite();
    return NextResponse.json({ faq });
  } catch (error) {
    return handleApiError(error, "update faq");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.faq.delete({ where: { id } });
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "delete faq");
  }
}
