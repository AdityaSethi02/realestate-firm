import sharp from "sharp";
import { createServiceClient } from "@/lib/supabase/admin";

export const STORAGE_BUCKET = "property-images";

const PUBLIC_PREFIX = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
const MAX_EDGE = 1920;
const JPEG_QUALITY = 82;

/** Extract object path inside the bucket from a public Storage URL. */
export function storagePathFromPublicUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const idx = parsed.pathname.indexOf(PUBLIC_PREFIX);
    if (idx === -1) return null;
    const path = decodeURIComponent(parsed.pathname.slice(idx + PUBLIC_PREFIX.length));
    return path || null;
  } catch {
    return null;
  }
}

export function isOurStorageUrl(url: string): boolean {
  return storagePathFromPublicUrl(url) !== null;
}

/** Allow only safe folder segments like properties/abc-123 */
export function sanitizeUploadFolder(raw: string | null | undefined): string {
  const cleaned = (raw ?? "misc")
    .trim()
    .replace(/\\/g, "/")
    .replace(/\.\./g, "")
    .replace(/[^a-zA-Z0-9/_-]/g, "")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
  return cleaned || "misc";
}

export async function compressImageBuffer(
  input: Buffer,
): Promise<{ buffer: Buffer; contentType: string; ext: string }> {
  const image = sharp(input, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  const width = meta.width ?? MAX_EDGE;
  const height = meta.height ?? MAX_EDGE;
  const needsResize = width > MAX_EDGE || height > MAX_EDGE;

  let pipeline = image;
  if (needsResize) {
    pipeline = pipeline.resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  const buffer = await pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
  return { buffer, contentType: "image/jpeg", ext: "jpg" };
}

export async function deleteStoragePaths(paths: string[]): Promise<void> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return;
  const supabase = createServiceClient();
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(unique);
  if (error) {
    console.error("[storage] delete failed", error.message, unique);
  }
}

export async function deleteStorageUrls(urls: (string | null | undefined)[]): Promise<void> {
  const paths = urls
    .filter((u): u is string => Boolean(u))
    .map(storagePathFromPublicUrl)
    .filter((p): p is string => Boolean(p));
  await deleteStoragePaths(paths);
}

/** Delete Storage objects present in `previous` but not in `next`. */
export async function deleteRemovedStorageUrls(
  previous: (string | null | undefined)[],
  next: (string | null | undefined)[],
): Promise<void> {
  const nextSet = new Set(next.filter(Boolean));
  const removed = previous.filter((url): url is string => Boolean(url) && !nextSet.has(url));
  await deleteStorageUrls(removed);
}
