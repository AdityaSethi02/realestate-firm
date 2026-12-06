import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { areaUpdateSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { deleteRemovedStorageUrls, deleteStorageUrls } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const area = await prisma.area.findUnique({ where: { id } });
    if (!area) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ area });
  } catch (error) {
    return handleApiError(error, "load area");
  }
}

export async function PATCH(request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await parseJson(request, areaUpdateSchema, "area");
    if (!result.ok) return result.response;
    const previous = await prisma.area.findUnique({
      where: { id },
      select: { image: true },
    });
    const area = await prisma.area.update({ where: { id }, data: result.data });
    if (result.data.image !== undefined) {
      await deleteRemovedStorageUrls([previous?.image], [area.image]);
    }
    revalidatePublicSite([`/areas/${area.slug}`]);
    return NextResponse.json({ area });
  } catch (error) {
    return handleApiError(error, "update area");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const count = await prisma.property.count({ where: { areaId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: `Area has ${count} propert${count === 1 ? "y" : "ies"}; reassign them first` },
        { status: 409 },
      );
    }
    const area = await prisma.area.findUnique({
      where: { id },
      select: { image: true, slug: true },
    });
    await prisma.area.delete({ where: { id } });
    await deleteStorageUrls([area?.image]);
    revalidatePublicSite(area?.slug ? [`/areas/${area.slug}`] : []);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "delete area");
  }
}
