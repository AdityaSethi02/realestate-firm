import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { faqSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const faqs = await prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
    return NextResponse.json({ faqs });
  } catch (error) {
    return handleApiError(error, "list faqs");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, faqSchema, "faq");
    if (!result.ok) return result.response;
    const faq = await prisma.faq.create({ data: result.data });
    revalidatePublicSite();
    return NextResponse.json({ faq }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "create faq");
  }
}
