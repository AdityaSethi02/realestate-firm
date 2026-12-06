import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { journalSchema } from "@/lib/admin-schemas";
import { revalidatePublicSite } from "@/lib/revalidate-site";

export async function GET() {
  try {
    await requireAdmin();
    const posts = await prisma.journalPost.findMany({ orderBy: { date: "desc" } });
    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error, "list journal posts");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const result = await parseJson(request, journalSchema, "journal post");
    if (!result.ok) return result.response;
    const post = await prisma.journalPost.create({ data: result.data });
    revalidatePublicSite([`/journal/${post.slug}`]);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "create journal post");
  }
}
