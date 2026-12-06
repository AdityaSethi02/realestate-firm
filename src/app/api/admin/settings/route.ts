import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { settingsSchema } from "@/lib/admin-schemas";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error, "load settings");
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, settingsSchema, "settings");
    if (!result.ok) return result.response;
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...result.data },
      update: result.data,
    });
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error, "save settings");
  }
}
