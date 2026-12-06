import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { areaSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const areas = await prisma.area.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { properties: true } } },
    });
    return NextResponse.json({ areas });
  } catch (error) {
    return handleApiError(error, "list areas");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, areaSchema, "area");
    if (!result.ok) return result.response;
    const area = await prisma.area.create({ data: result.data });
    revalidatePublicSite([`/areas/${area.slug}`]);
    return NextResponse.json({ area }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "create area");
  }
}
