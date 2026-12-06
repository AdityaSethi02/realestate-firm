import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJson } from "@/lib/admin-api";
import { journalUpdateSchema } from "@/lib/admin-schemas";
import { deleteRemovedStorageUrls, deleteStorageUrls } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const post = await prisma.journalPost.findUnique({ where: { id } });
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ post });
  } catch (error) {
    return handleApiError(error, "load journal post");
  }
}

export async function PATCH(request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await parseJson(request, journalUpdateSchema, "journal post");
    if (!result.ok) return result.response;
    const previous = await prisma.journalPost.findUnique({
      where: { id },
      select: { image: true },
    });
    const post = await prisma.journalPost.update({ where: { id }, data: result.data });
    if (result.data.image !== undefined) {
      await deleteRemovedStorageUrls([previous?.image], [post.image]);
    }
    return NextResponse.json({ post });
  } catch (error) {
    return handleApiError(error, "update journal post");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const post = await prisma.journalPost.findUnique({
      where: { id },
      select: { image: true },
    });
    await prisma.journalPost.delete({ where: { id } });
    await deleteStorageUrls([post?.image]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "delete journal post");
  }
}
