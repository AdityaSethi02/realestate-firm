import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { settingsSchema } from "@/lib/admin-schemas";
import { ensureSiteSettings, siteSettingsCreateFromSeed } from "@/lib/data/settings";
import {
  revalidatePublicSite,
  revalidateSiteSettingsCache,
} from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await ensureSiteSettings();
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
    const data = result.data;
    const createBase = siteSettingsCreateFromSeed();
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { ...createBase, ...data, id: "default" },
      update: data,
    });
    revalidateSiteSettingsCache();
    revalidatePublicSite();
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error, "save settings");
  }
}
