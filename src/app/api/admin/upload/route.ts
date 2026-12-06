import { NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/admin";
import {
  STORAGE_BUCKET,
  compressImageBuffer,
  deleteStorageUrls,
  sanitizeUploadFolder,
  storagePathFromPublicUrl,
} from "@/lib/storage";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const form = await request.formData();
    const file = form.get("file");
    const folder = sanitizeUploadFolder(
      typeof form.get("folder") === "string" ? String(form.get("folder")) : "misc",
    );
    const replaceUrl =
      typeof form.get("replaceUrl") === "string" ? String(form.get("replaceUrl")) : "";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only images allowed" }, { status: 400 });
    }

    const raw = Buffer.from(await file.arrayBuffer());
    const { buffer, contentType, ext } = await compressImageBuffer(raw);
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const supabase = createServiceClient();
    await supabase.storage.createBucket(STORAGE_BUCKET, { public: true }).catch(() => null);

    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, buffer, {
      contentType,
      upsert: false,
      cacheControl: "31536000",
    });

    if (error) {
      console.error("[upload]", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (replaceUrl && storagePathFromPublicUrl(replaceUrl)) {
      await deleteStorageUrls([replaceUrl]);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

    return NextResponse.json({ url: publicUrl, path });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[upload]", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

/** Remove a Storage object by public URL (admin only). */
export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const body = (await request.json().catch(() => null)) as { url?: string } | null;
    const url = body?.url?.trim();
    if (!url) {
      return NextResponse.json({ error: "url required" }, { status: 400 });
    }
    if (!storagePathFromPublicUrl(url)) {
      return NextResponse.json({ ok: true, skipped: true });
    }
    await deleteStorageUrls([url]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[upload DELETE]", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
