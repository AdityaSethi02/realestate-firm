import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { serviceSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ services });
  } catch (error) {
    return handleApiError(error, "list services");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, serviceSchema, "service");
    if (!result.ok) return result.response;
    const service = await prisma.service.create({ data: result.data });
    revalidatePublicSite(["/services"]);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "create service");
  }
}
