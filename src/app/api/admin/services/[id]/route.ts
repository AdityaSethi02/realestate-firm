import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { serviceUpdateSchema } from "@/lib/admin-schemas";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await parseJson(request, serviceUpdateSchema, "service");
    if (!result.ok) return result.response;
    const service = await prisma.service.update({ where: { id }, data: result.data });
    return NextResponse.json({ service });
  } catch (error) {
    return handleApiError(error, "update service");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "delete service");
  }
}
